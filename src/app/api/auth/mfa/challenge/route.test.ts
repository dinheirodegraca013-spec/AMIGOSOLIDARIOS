import { AuthRetryableFetchError } from "@supabase/auth-js";
import type { SetAllCookies } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { createServerClient } = vi.hoisted(() => ({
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

const origin =
  "https://amigosolidariosofc-synthetic-dinheirodegraca013-specs-projects.vercel.app";
const factorId = "4c4add60-8bcb-4ebd-a423-b90487cc66d5";
const approvedUserId = "11111111-1111-4111-8111-111111111111";
const user = {
  id: approvedUserId,
  user_metadata: { role: "SUPER_ADMIN" },
  factors: [{ id: factorId, status: "unverified", factor_type: "totp" }],
};
const verify = vi.fn();
const refresh = vi.fn();
let queueInitialCookie: boolean;
let refreshedAal: "aal1" | "aal2";

function request(payload: unknown, requestOrigin = origin) {
  return new NextRequest(`${origin}/api/auth/mfa/challenge`, {
    method: "POST",
    headers: {
      origin: requestOrigin,
      host: new URL(origin).host,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_URL", new URL(origin).host);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_URL",
    "https://ephujmowttoqckmlizpm.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
    "ephujmowttoqckmlizpm.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ["sb", "publishable", "abcdefghijklmnopqrstuv", "12345678"].join("_"),
  );
  vi.resetAllMocks();
  queueInitialCookie = false;
  refreshedAal = "aal2";
  refresh.mockResolvedValue({
    data: { session: { user, access_token: "refreshed-aal2" }, user },
    error: null,
  });
  verify.mockResolvedValue({
    data: { user, refresh_token: "after-verification" },
    error: null,
  });
  createServerClient.mockImplementation(
    (_url, _key, { cookies }: { cookies: { setAll: SetAllCookies } }) => ({
      auth: {
        getUser: async () => {
          if (queueInitialCookie) {
            await cookies.setAll(
              [{ name: "sb-session", value: "earlier-aal1", options: {} }],
              {},
            );
          }
          return { data: { user }, error: null };
        },
        mfa: {
          challenge: async () => ({
            data: {
              id: "challenge",
              type: "totp",
              expires_at: Date.now() / 1000 + 60,
            },
            error: null,
          }),
          verify: async () => {
            const result = await verify();
            if (!result.error) {
              await cookies.setAll(
                [
                  {
                    name: "sb-session",
                    value: "verify-rotated-session",
                    options: {},
                  },
                ],
                {},
              );
            }
            return result;
          },
        },
        refreshSession: async () => {
          const result = await refresh();
          if (result.error) return result;
          await cookies.setAll(
            [
              {
                name: "sb-session",
                value: "refreshed-aal2",
                options: { domain: "invalid.example" },
              },
            ],
            {
              "Cache-Control": "private, no-store, max-age=0",
              Pragma: "no-cache",
            },
          );
          return result;
        },
        getClaims: async (jwt?: string) => ({
          data: {
            claims: {
              sub: user.id,
              session_id: "test-session",
              aal: jwt ? refreshedAal : "aal1",
              amr: [{ method: "password", timestamp: 1 }],
            },
          },
          error: null,
        }),
      },
    }),
  );
});
afterEach(() => vi.unstubAllEnvs());

it("blocks CSRF before creating an Auth client", async () => {
  const response = await POST(
    request({ factorId, code: "012345" }, "https://other.example"),
  );
  expect(response.status).toBe(403);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(createServerClient).not.toHaveBeenCalled();
});

it.each([
  { data: { user: null }, error: null },
  { data: { user: null }, error: { message: "expired session" } },
])(
  "requires an authenticated session before starting an MFA challenge",
  async (identity) => {
    const challenge = vi.fn();
    createServerClient.mockImplementationOnce(() => ({
      auth: {
        getUser: vi.fn().mockResolvedValue(identity),
        getClaims: vi.fn(),
        mfa: { challenge, verify },
      },
    }));

    const response = await POST(request({ factorId, code: "012345" }));

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ ok: false });
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(challenge).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
  },
);

it.each([
  { factorId: "../other", code: "012345" },
  { factorId, code: "12345" },
  { factorId, code: 123456 },
  { factorId, code: "012345\n" },
])("rejects malformed input before calling Auth", async (payload) => {
  const response = await POST(request(payload));
  expect(response.status).toBe(400);
  expect(createServerClient).not.toHaveBeenCalled();
});

it("does not return provider details or emit refreshed cookies for a rejected code", async () => {
  verify.mockResolvedValue({
    data: null,
    error: {
      code: "mfa_challenge_expired",
      message: "private provider details",
    },
  });
  const response = await POST(request({ factorId, code: "012345" }));
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({ ok: false });
  expect(response.headers.get("Set-Cookie")).toBeNull();
});

it("requires sign-in when persisting a verified TOTP session fails", async () => {
  vi.spyOn(
    Object.getPrototypeOf(new NextResponse().cookies),
    "set",
  ).mockImplementation(() => {
    throw new Error("synthetic response cookie failure");
  });

  const response = await POST(request({ factorId, code: "012345" }));

  expect(verify).toHaveBeenCalledOnce();
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ ok: false });
  expect(response.headers.get("Set-Cookie")).toBeNull();
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
});

it("forwards the refreshed AAL2 session as a secure cookie and returns no role or token", async () => {
  const response = await POST(request({ factorId, code: "012345" }));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  const cookie = response.headers.get("Set-Cookie");
  expect(cookie).toContain("sb-session=refreshed-aal2");
  expect(cookie).toContain("Path=/");
  expect(cookie).toContain("HttpOnly");
  expect(cookie).toContain("Secure");
  expect(cookie).toContain("SameSite=lax");
  expect(cookie).not.toContain("Domain=");
  expect(response.headers.get("Cache-Control")).toBe(
    "private, no-store, max-age=0",
  );
  expect(response.headers.get("Pragma")).toBe("no-cache");
});

it("allows the OTP over loopback HTTP only in local development", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  const response = await POST(
    new NextRequest("http://127.0.0.1:3000/api/auth/mfa/challenge", {
      method: "POST",
      headers: {
        origin: "http://127.0.0.1:3000",
        host: "127.0.0.1:3000",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ factorId, code: "012345" }),
    }),
  );
  expect(response.status).toBe(200);
  expect(createServerClient).toHaveBeenCalledOnce();
});

it("rejects the OTP over cleartext outside local loopback", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  const response = await POST(
    new NextRequest("http://192.0.2.5:3000/api/auth/mfa/challenge", {
      method: "POST",
      headers: {
        origin: "http://192.0.2.5:3000",
        host: "192.0.2.5:3000",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ factorId, code: "012345" }),
    }),
  );
  expect(response.status).toBe(403);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(createServerClient).not.toHaveBeenCalled();
});

it.each(["preview", "production"] as const)(
  "rejects loopback HTTP when Vercel target is %s",
  async (target) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", target);
    const response = await POST(
      new NextRequest("http://127.0.0.1:3000/api/auth/mfa/challenge", {
        method: "POST",
        headers: {
          origin: "http://127.0.0.1:3000",
          host: "127.0.0.1:3000",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ factorId, code: "012345" }),
      }),
    );
    expect(response.status).toBe(403);
    expect(createServerClient).not.toHaveBeenCalled();
  },
);

it.each(["refresh", "aal"] as const)(
  "requires sign-in without sending queued cookies when %s fails after verify",
  async (stage) => {
    if (stage === "refresh") {
      refresh.mockResolvedValue({
        data: { session: null },
        error: { message: "private refresh failure" },
      });
    } else {
      refreshedAal = "aal1";
    }
    const response = await POST(request({ factorId, code: "012345" }));
    expect(response.status).toBe(401);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ ok: false });
  },
);

it.each([
  [429, 429],
  [503, 401],
])(
  "maps verify provider status %i to %i without exposing provider details",
  async (status, expected) => {
    verify.mockResolvedValue({
      data: null,
      error: { status, message: "private provider failure" },
    });
    const response = await POST(request({ factorId, code: "012345" }));
    expect(response.status).toBe(expected);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ ok: false });
  },
);

it("requires sign-in and discards queued cookies if the Auth verify response is lost", async () => {
  queueInitialCookie = true;
  verify.mockResolvedValue({
    data: null,
    error: new AuthRetryableFetchError("private transport details", 0),
  });
  const response = await POST(request({ factorId, code: "012345" }));
  expect(response.status).toBe(401);
  expect(response.headers.get("Set-Cookie")).toBeNull();
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(await response.json()).toEqual({ ok: false });
  expect(refresh).not.toHaveBeenCalled();
});
