import type { SetAllCookies } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { signOut, createServerClient } = vi.hoisted(() => ({
  signOut: vi.fn(),
  createServerClient: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@supabase/ssr", () => ({ createServerClient }));

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const POST =
  route?.POST ??
  (async (_request: NextRequest) => new Response(null, { status: 501 }));

const origin = "http://127.0.0.1:3000";
let sdkHeaders: Record<string, string> = {};

function request(requestOrigin = origin) {
  return new NextRequest(`${origin}/api/auth/sign-out`, {
    method: "POST",
    headers: {
      Origin: requestOrigin,
      Host: "127.0.0.1:3000",
      Cookie: "sb-session=synthetic",
    },
  });
}

beforeEach(() => {
  sdkHeaders = {};
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
  vi.stubEnv(
    "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
    "dev-project.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ["sb", "publishable", "abcdefghijklmnopqrstuv", "12345678"].join("_"),
  );
  signOut.mockReset().mockResolvedValue({ error: null });
  createServerClient
    .mockReset()
    .mockImplementation(
      (_url, _key, { cookies }: { cookies: { setAll: SetAllCookies } }) => ({
        auth: {
          signOut: async (options: unknown) => {
            await cookies.setAll(
              [
                {
                  name: "sb-dev-project-auth-token",
                  value: "",
                  options: { maxAge: 0 },
                },
              ],
              sdkHeaders,
            );
            return signOut(options);
          },
        },
      }),
    );
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/auth/sign-out", () => {
  it("rejects an authorized Origin sent to another destination", async () => {
    const response = await POST(
      new NextRequest("http://localhost:3000/api/auth/sign-out", {
        method: "POST",
        headers: {
          Origin: origin,
          Host: "localhost:3000",
          Cookie: "sb-session=synthetic",
        },
      }),
    );
    expect(response.status).toBe(403);
    expect(createServerClient).not.toHaveBeenCalled();
  });

  it("preserves the provider cache headers with the session cookie", async () => {
    sdkHeaders = {
      "Cache-Control":
        "private, no-cache, no-store, must-revalidate, max-age=0",
      Expires: "0",
      Pragma: "no-cache",
    };
    const response = await POST(request());
    expect(response.headers.get("Cache-Control")).toContain("no-cache");
    expect(response.headers.get("Cache-Control")).toContain("must-revalidate");
    expect(response.headers.get("Cache-Control")).toContain("max-age=0");
    expect(response.headers.get("Cache-Control")).toContain("private");
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(response.headers.get("Expires")).toBe("0");
    expect(response.headers.get("Pragma")).toBe("no-cache");
    expect(response.headers.get("Set-Cookie")).toContain(
      "sb-dev-project-auth-token=",
    );
  });

  it("revokes only the current session and forwards cookie removal", async () => {
    const response = await POST(request());

    expect(signOut).toHaveBeenCalledExactlyOnceWith({ scope: "local" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, localSignedOut: true });
    expect(response.headers.get("Set-Cookie")).toMatch(
      /sb-dev-project-auth-token=;.*Max-Age=0/i,
    );
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("rejects a different Origin without calling Supabase", async () => {
    const response = await POST(request("https://other.example"));

    expect(response.status).toBe(403);
    expect(signOut).not.toHaveBeenCalled();
    expect(response.headers.get("Set-Cookie")).toBeNull();
  });

  it("preserves local cookie removal if remote revocation fails", async () => {
    signOut.mockResolvedValue({
      error: { message: "provider internal details" },
    });
    const response = await POST(request());

    expect(response.status).toBe(503);
    expect(response.headers.get("Set-Cookie")).toMatch(
      /sb-dev-project-auth-token=;.*Max-Age=0/i,
    );
    const body = await response.json();
    expect(body).toEqual({ ok: false, localSignedOut: true });
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(JSON.stringify(body)).not.toContain("provider internal details");
  });

  it("reports local sign-out as incomplete when no session cookie was cleared", async () => {
    createServerClient.mockImplementationOnce(() => {
      throw new Error("client unavailable");
    });
    const response = await POST(request());

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, localSignedOut: false });
    expect(response.headers.get("Set-Cookie")).toBeNull();
  });
});
