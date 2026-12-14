import type { SetAllCookies } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  cookies: vi.fn(),
  createServerClient: vi.fn(),
  publishableKey: [
    "sb",
    "publishable",
    "abcdefghijklmnopqrstuv",
    "12345678",
  ].join("_"),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: mocks.cookies }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: mocks.createServerClient,
}));
vi.mock("./config", () => ({
  readSupabasePublicConfig: () => ({
    url: "https://development.supabase.co",
    publishableKey: mocks.publishableKey,
  }),
}));

import * as serverClient from "./server";

describe("Supabase server client API", () => {
  beforeEach(() => {
    mocks.cookies.mockReset();
    mocks.createServerClient.mockReset();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL_ENV", undefined);
  });

  afterEach(() => vi.unstubAllEnvs());

  it("does not expose a context-ambiguous server client", () => {
    expect(serverClient).not.toHaveProperty("createSupabaseServerClient");
  });

  it("names the read-only Server Component client explicitly", () => {
    expect(serverClient.createSupabaseServerComponentClient).toBeTypeOf(
      "function",
    );
  });

  it("exposes a context-specific writable Server Action client", () => {
    expect(serverClient).toHaveProperty(
      "createSupabaseServerActionClient",
      expect.any(Function),
    );
  });

  it("reads cookies per request without attempting to write in Server Components", async () => {
    const cookieStore = {
      getAll: () => [{ name: "sb-session", value: "synthetic" }],
      set: vi.fn(),
    };
    mocks.cookies.mockResolvedValue(cookieStore);

    await serverClient.createSupabaseServerComponentClient();
    await serverClient.createSupabaseServerComponentClient();

    expect(mocks.cookies).toHaveBeenCalledTimes(2);
    expect(mocks.createServerClient).toHaveBeenCalledTimes(2);
    const { cookies } = mocks.createServerClient.mock.calls[0][2];
    expect(cookies.getAll()).toEqual(cookieStore.getAll());
    cookies.setAll?.(
      [{ name: "sb-session", value: "refreshed", options: {} }],
      {},
    );
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it("writes hardened session cookies in Server Actions", async () => {
    const cookieStore = {
      getAll: () => [{ name: "sb-session", value: "synthetic" }],
      set: vi.fn(),
    };
    mocks.cookies.mockResolvedValue(cookieStore);

    await serverClient.createSupabaseServerActionClient();
    const { cookies } = mocks.createServerClient.mock.calls[0][2];
    expect(cookies.getAll()).toEqual(cookieStore.getAll());
    const setAll: SetAllCookies = cookies.setAll;
    await setAll(
      [
        {
          name: "sb-session",
          value: "refreshed",
          options: {
            domain: "example.org",
            path: "/auth",
            sameSite: "none",
            secure: true,
          },
        },
      ],
      {},
    );

    expect(cookieStore.set).toHaveBeenCalledExactlyOnceWith(
      "sb-session",
      "refreshed",
      {
        domain: undefined,
        path: "/",
        sameSite: "lax",
        secure: false,
        httpOnly: true,
      },
    );
  });

  it("propagates Server Action cookie-write errors", async () => {
    const cookieStore = {
      getAll: () => [],
      set: vi.fn(() => {
        throw new Error("synthetic action cookie failure");
      }),
    };
    mocks.cookies.mockResolvedValue(cookieStore);

    await serverClient.createSupabaseServerActionClient();
    const { cookies } = mocks.createServerClient.mock.calls[0][2];
    const setAll: SetAllCookies = cookies.setAll;

    await expect(async () =>
      setAll([{ name: "sb-session", value: "refreshed", options: {} }], {}),
    ).rejects.toThrow("synthetic action cookie failure");
  });

  it("reads request cookies and writes hardened cookies and all supplied headers to the route response", async () => {
    expect(serverClient).toHaveProperty(
      "createSupabaseRouteHandlerClient",
      expect.any(Function),
    );
    const request = new NextRequest("http://127.0.0.1:3000/api/auth/sign-in", {
      headers: { Cookie: "sb-session=synthetic" },
    });
    const response = NextResponse.json({ ok: true });
    serverClient.createSupabaseRouteHandlerClient(request, response);
    const { cookies } = mocks.createServerClient.mock.calls[0][2];
    expect(cookies.getAll()).toEqual([
      { name: "sb-session", value: "synthetic" },
    ]);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    const setAll: SetAllCookies = cookies.setAll;
    await setAll(
      [
        {
          name: "sb-session",
          value: "refreshed",
          options: {
            domain: "example.org",
            path: "/auth",
            sameSite: "none",
            secure: true,
          },
        },
      ],
      {
        "Cache-Control":
          "private, no-cache, no-store, must-revalidate, max-age=0",
        Expires: "0",
        Pragma: "no-cache",
        "x-test-header": "supplied",
      },
    );
    const written = response.headers.get("Set-Cookie");
    expect(written).toContain("sb-session=refreshed");
    expect(written).toContain("Path=/;");
    expect(written).toContain("HttpOnly");
    expect(written).toContain("SameSite=lax");
    expect(written).not.toMatch(/Domain=|; Secure/i);
    expect(response.headers.get("Cache-Control")).toContain(
      "private, no-cache, no-store",
    );
    expect(response.headers.get("Expires")).toBe("0");
    expect(response.headers.get("Pragma")).toBe("no-cache");
    expect(response.headers.get("x-test-header")).toBe("supplied");
    expect(mocks.cookies).not.toHaveBeenCalled();
  });

  it("propagates a Route Handler cookie-write error to its caller", async () => {
    expect(serverClient).toHaveProperty(
      "createSupabaseRouteHandlerClient",
      expect.any(Function),
    );
    const request = new NextRequest("https://sigs.example/api/auth/sign-in");
    const response = NextResponse.json({ ok: true });
    vi.spyOn(response.cookies, "set").mockImplementation(() => {
      throw new Error("synthetic write error");
    });
    serverClient.createSupabaseRouteHandlerClient(request, response);
    const { cookies } = mocks.createServerClient.mock.calls[0][2];
    const setAll: SetAllCookies = cookies.setAll;
    await expect(async () =>
      setAll([{ name: "sb-session", value: "synthetic", options: {} }], {}),
    ).rejects.toThrow("synthetic write error");
  });
});
