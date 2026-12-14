import type { SetAllCookies } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { proxy } from "../../proxy";

const { createServerClient, getClaims } = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  getClaims: vi.fn(),
}));

vi.mock("@supabase/ssr", () => ({ createServerClient }));

const cacheHeaders = {
  "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0",
  Expires: "0",
  Pragma: "no-cache",
};

describe("Supabase Proxy session refresh", () => {
  beforeEach(() => {
    createServerClient.mockReset();
    getClaims.mockReset().mockResolvedValue({ data: null, error: null });
    createServerClient.mockReturnValue({ auth: { getClaims } });
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "dev-project.supabase.co",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      ["sb", "publishable", "abcdefghijklmnopqrstuv", "12345678"].join("_"),
    );
  });

  afterEach(() => vi.unstubAllEnvs());

  it("refreshes the request cookies forwarded to rendering and sends host-only cookies and all cache headers", async () => {
    const request = new NextRequest("https://sigs.example/workspace", {
      headers: {
        Cookie: "sb-dev-project-auth-token=old; sb-stale=old; theme=light",
      },
    });
    createServerClient.mockImplementation(
      (
        _url,
        _key,
        {
          cookies,
        }: { cookies: { getAll: () => unknown; setAll: SetAllCookies } },
      ) => ({
        auth: {
          async getClaims() {
            expect(cookies.getAll()).toEqual([
              { name: "sb-dev-project-auth-token", value: "old" },
              { name: "sb-stale", value: "old" },
              { name: "theme", value: "light" },
            ]);
            await cookies.setAll(
              [
                {
                  name: "sb-dev-project-auth-token",
                  value: "refreshed",
                  options: {
                    domain: "sigs.example",
                    path: "/auth",
                    sameSite: "none",
                    httpOnly: false,
                    secure: false,
                  },
                },
                { name: "sb-stale", value: "", options: { maxAge: 0 } },
              ],
              cacheHeaders,
            );
            await cookies.setAll(
              [{ name: "sb-extra", value: "chunk", options: {} }],
              {},
            );
            return { data: { claims: { sub: "synthetic" } }, error: null };
          },
        },
      }),
    );

    const response = await proxy(request);
    expect(request.cookies.get("sb-dev-project-auth-token")?.value).toBe(
      "refreshed",
    );
    expect(request.cookies.has("sb-stale")).toBe(false);
    const forwardedCookies = response.headers.get(
      "x-middleware-request-cookie",
    );
    expect(forwardedCookies).toContain("sb-dev-project-auth-token=refreshed");
    expect(forwardedCookies).toContain("theme=light");
    expect(forwardedCookies).toContain("sb-extra=chunk");
    expect(forwardedCookies).not.toContain("sb-stale");
    expect(response.cookies.get("sb-dev-project-auth-token")).toMatchObject({
      value: "refreshed",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: true,
    });
    expect(response.headers.get("Set-Cookie")).not.toMatch(/Domain=/i);
    expect(response.headers.get("Set-Cookie")).toContain("Max-Age=0");
    expect(response.cookies.get("sb-extra")?.value).toBe("chunk");
    for (const [name, value] of Object.entries(cacheHeaders)) {
      expect(response.headers.get(name)).toBe(value);
    }
    const nonce = response.headers.get("x-middleware-request-x-nonce");
    expect(nonce).toBeTruthy();
    expect(response.headers.get("Content-Security-Policy")).toContain(
      `'nonce-${nonce}'`,
    );
    expect(
      response.headers.get("x-middleware-request-content-security-policy"),
    ).toBe(response.headers.get("Content-Security-Policy"));
  });

  it("creates a client and nonce per request and disables caching even when claims require no refresh", async () => {
    getClaims.mockResolvedValue({
      data: { claims: { sub: "synthetic" } },
      error: null,
    });
    const first = await proxy(
      new NextRequest("https://sigs.example/", {
        headers: { Cookie: "sb-dev-project-auth-token=first" },
      }),
    );
    const second = await proxy(
      new NextRequest("https://sigs.example/", {
        headers: { Cookie: "sb-dev-project-auth-token=second" },
      }),
    );

    expect(createServerClient).toHaveBeenCalledTimes(2);
    expect(getClaims).toHaveBeenCalledTimes(2);
    expect(first.headers.get("Cache-Control")).toBe("private, no-store");
    expect(second.headers.get("Cache-Control")).toBe("private, no-store");
    expect(first.headers.get("x-middleware-request-x-nonce")).not.toBe(
      second.headers.get("x-middleware-request-x-nonce"),
    );
  });

  it("skips Supabase Auth for anonymous requests without a session cookie", async () => {
    const response = await proxy(
      new NextRequest("https://sigs.example/", {
        headers: { Cookie: "theme=light; locale=pt-BR" },
      }),
    );

    expect(createServerClient).not.toHaveBeenCalled();
    expect(response.headers.has("Set-Cookie")).toBe(false);
    expect(response.headers.has("Cache-Control")).toBe(false);
    expect(response.headers.get("Content-Security-Policy")).toContain(
      "https://dev-project.supabase.co",
    );
  });

  it("checks Supabase Auth when a session is stored in numbered cookie chunks", async () => {
    const response = await proxy(
      new NextRequest("https://sigs.example/workspace", {
        headers: { Cookie: "sb-dev-project-auth-token.0=chunked" },
      }),
    );

    expect(createServerClient).toHaveBeenCalledOnce();
    expect(getClaims).toHaveBeenCalledOnce();
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("keeps health and CSP available without constructing an Auth client when config is incomplete", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", undefined);
    const response = await proxy(
      new NextRequest("https://sigs.example/api/ready"),
    );

    expect(createServerClient).not.toHaveBeenCalled();
    expect(response.headers.get("Content-Security-Policy")).toContain(
      "connect-src 'self';",
    );
    expect(response.headers.has("Set-Cookie")).toBe(false);
  });
});
