import type { SetAllCookies } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { signIn, createServerClient } = vi.hoisted(() => ({
  signIn: vi.fn(),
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
let queueCookieBeforeSignInResult = false;
let sessionCookieName = "sb-session";
const email = "login@example.org";
const password = " senha de teste ";
const token = "synthetic-access-token";
const approvedUserId = "11111111-1111-4111-8111-111111111111";
const secondUserId = "22222222-2222-4222-8222-222222222222";
const session = {
  access_token: token,
  refresh_token: "synthetic-refresh-token",
};

function request(
  body: string,
  requestOrigin: string | null = origin,
  contentType = "application/json",
) {
  const headers = new Headers({
    "Content-Type": contentType,
    Host: "127.0.0.1:3000",
  });
  if (requestOrigin !== null) headers.set("Origin", requestOrigin);
  return new NextRequest(`${origin}/api/auth/sign-in`, {
    method: "POST",
    headers,
    body,
  });
}

beforeEach(() => {
  sdkHeaders = {};
  queueCookieBeforeSignInResult = false;
  sessionCookieName = "sb-session";
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", email);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
  vi.stubEnv(
    "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
    "dev-project.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ["sb", "publishable", "abcdefghijklmnopqrstuv", "12345678"].join("_"),
  );
  signIn.mockReset();
  createServerClient
    .mockReset()
    .mockImplementation(
      (_url, _key, { cookies }: { cookies: { setAll: SetAllCookies } }) => ({
        auth: {
          signInWithPassword: async (credentials: unknown) => {
            if (queueCookieBeforeSignInResult)
              await cookies.setAll(
                [{ name: "sb-pending", value: "unconfirmed", options: {} }],
                sdkHeaders,
              );
            const result = await signIn(credentials);
            if (result.data.session)
              await cookies.setAll(
                [{ name: sessionCookieName, value: token, options: {} }],
                sdkHeaders,
              );
            return result;
          },
        },
      }),
    );
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/auth/sign-in", () => {
  it("rejects an authorized Origin sent to another destination", async () => {
    const response = await POST(
      new NextRequest("http://localhost:3000/api/auth/sign-in", {
        method: "POST",
        headers: {
          Origin: origin,
          Host: "localhost:3000",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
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
    signIn.mockResolvedValue({
      data: { session, user: { id: approvedUserId } },
      error: null,
    });
    const response = await POST(request(JSON.stringify({ email, password })));
    expect(response.headers.get("Cache-Control")).toContain("no-cache");
    expect(response.headers.get("Cache-Control")).toContain("must-revalidate");
    expect(response.headers.get("Cache-Control")).toContain("max-age=0");
    expect(response.headers.get("Cache-Control")).toContain("private");
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(response.headers.get("Expires")).toBe("0");
    expect(response.headers.get("Pragma")).toBe("no-cache");
    expect(response.headers.get("Set-Cookie")).toContain("sb-session=");
  });

  it("stores the session in a cookie and returns only a generic success result", async () => {
    signIn.mockResolvedValue({
      data: { session, user: { id: approvedUserId } },
      error: null,
    });

    const response = await POST(request(JSON.stringify({ email, password })));

    expect(response.status).toBe(200);
    expect(signIn).toHaveBeenCalledExactlyOnceWith({ email, password });
    expect(response.headers.get("Set-Cookie")).toContain(`sb-session=${token}`);
    expect(response.headers.get("Set-Cookie")).toContain("HttpOnly");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ ok: true });
  });

  it("normalizes the approved email before sending it to Supabase", async () => {
    signIn.mockResolvedValue({
      data: { session, user: { id: approvedUserId } },
      error: null,
    });

    const response = await POST(
      request(JSON.stringify({ email: email.toUpperCase(), password })),
    );

    expect(response.status).toBe(200);
    expect(signIn).toHaveBeenCalledExactlyOnceWith({ email, password });
  });

  it("rejects another valid Auth user without forwarding any cookies", async () => {
    signIn.mockResolvedValue({
      data: { session, user: { id: secondUserId } },
      error: null,
    });
    const response = await POST(request(JSON.stringify({ email, password })));
    expect(response.status).toBe(401);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(await response.json()).toEqual({ ok: false });
  });

  it("rejects an email outside the synthetic account before calling Supabase", async () => {
    signIn.mockResolvedValue({
      data: { session, user: { id: approvedUserId } },
      error: null,
    });
    const response = await POST(
      request(JSON.stringify({ email: "someone-else@example.org", password })),
    );
    expect(response.status).toBe(401);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(await response.json()).toEqual({ ok: false });
    expect(createServerClient).not.toHaveBeenCalled();
  });

  it("fails closed when the synthetic account email is not configured", async () => {
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", undefined);
    signIn.mockResolvedValue({
      data: { session, user: { id: approvedUserId } },
      error: null,
    });
    const response = await POST(request(JSON.stringify({ email, password })));
    expect(response.status).toBe(401);
    expect(createServerClient).not.toHaveBeenCalled();
  });

  it.each([undefined, "invalid-uuid"])(
    "fails closed with no session cookies when allowlist is %s",
    async (configuredId) => {
      vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", configuredId);
      signIn.mockResolvedValue({
        data: { session, user: { id: approvedUserId } },
        error: null,
      });
      const response = await POST(request(JSON.stringify({ email, password })));
      expect(response.status).toBe(401);
      expect(response.headers.get("Set-Cookie")).toBeNull();
      expect(createServerClient).not.toHaveBeenCalled();
    },
  );

  it.each([null, "null", "https://other.example", "http://localhost:3000"])(
    "rejects origin %s before calling Supabase",
    async (requestOrigin) => {
      const response = await POST(
        request(JSON.stringify({ email, password }), requestOrigin),
      );
      expect(response.status).toBe(403);
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
      expect(createServerClient).not.toHaveBeenCalled();
    },
  );

  it("rejects a cross-site browser submission before calling Supabase", async () => {
    const incoming = request(JSON.stringify({ email, password }));
    incoming.headers.set("Sec-Fetch-Site", "cross-site");
    const response = await POST(incoming);
    expect(response.status).toBe(403);
    expect(createServerClient).not.toHaveBeenCalled();
  });

  it.each([
    ["not JSON", "application/json"],
    [JSON.stringify({ email, password }), "text/plain"],
    [JSON.stringify({ email, password: "" }), "application/json"],
    [JSON.stringify({ email, password: 123 }), "application/json"],
    [JSON.stringify({ email: "invalid", password }), "application/json"],
  ])(
    "rejects invalid input before calling Supabase (%s)",
    async (body, type) => {
      const response = await POST(request(body, origin, type));
      expect(response.status).toBe(400);
      expect(signIn).not.toHaveBeenCalled();
    },
  );

  it("rejects an oversized sign-in body before calling Supabase", async () => {
    const response = await POST(
      request(JSON.stringify({ email, password: "x".repeat(33 * 1024) })),
    );
    expect(response.status).toBe(413);
    expect(signIn).not.toHaveBeenCalled();
  });

  it("returns identical generic responses for unknown account and invalid password", async () => {
    signIn
      .mockResolvedValueOnce({
        data: { session: null, user: null },
        error: { message: "provider: user unknown", status: 400 },
      })
      .mockResolvedValueOnce({
        data: { session: null, user: null },
        error: { message: "provider: bad password", status: 400 },
      });
    const body = JSON.stringify({ email, password });

    const unknownAccount = await POST(request(body));
    const wrongPassword = await POST(request(body));

    expect(unknownAccount.status).toBe(401);
    expect(wrongPassword.status).toBe(401);
    expect(await unknownAccount.json()).toEqual(await wrongPassword.json());
    expect(wrongPassword.headers.get("Set-Cookie")).toBeNull();
  });

  it.each([0, 500, 503])(
    "reports Supabase transport/server status %s as a generic temporary failure",
    async (status) => {
      signIn.mockResolvedValue({
        data: { session: null, user: null },
        error: { message: "provider internal details", status },
      });

      const response = await POST(request(JSON.stringify({ email, password })));
      const body = await response.text();

      expect(response.status).toBe(503);
      expect(response.headers.get("Set-Cookie")).toBeNull();
      expect(JSON.parse(body)).toEqual({ ok: false });
      expect(body).not.toContain("provider internal details");
    },
  );

  it("returns a generic throttling response without provider details", async () => {
    signIn.mockResolvedValue({
      data: { session: null, user: null },
      error: {
        message: "provider rate limit details",
        status: 429,
        code: "over_request_rate_limit",
      },
    });

    const response = await POST(request(JSON.stringify({ email, password })));
    const body = await response.text();

    expect(response.status).toBe(429);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(JSON.parse(body)).toEqual({ ok: false });
    expect(body).not.toContain("provider rate limit details");
  });

  it("recognizes HTTP 429 without a provider code and drops queued cookies", async () => {
    queueCookieBeforeSignInResult = true;
    signIn.mockResolvedValue({
      data: { session: null, user: null },
      error: {
        message: "provider throttling details",
        status: 429,
      },
    });

    const response = await POST(request(JSON.stringify({ email, password })));
    const body = await response.text();

    expect(response.status).toBe(429);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(JSON.parse(body)).toEqual({ ok: false });
    expect(body).not.toContain("provider throttling details");
  });

  it("recognizes the Auth rate-limit code even without an HTTP status", async () => {
    signIn.mockResolvedValue({
      data: { session: null, user: null },
      error: {
        message: "provider rate limit details",
        code: "over_request_rate_limit",
      },
    });

    const response = await POST(request(JSON.stringify({ email, password })));

    expect(response.status).toBe(429);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(await response.json()).toEqual({ ok: false });
  });

  it("discards cookies queued before Auth rejects the credentials", async () => {
    queueCookieBeforeSignInResult = true;
    signIn.mockResolvedValue({
      data: { session: null, user: null },
      error: { message: "invalid credentials", status: 400 },
    });

    const response = await POST(request(JSON.stringify({ email, password })));

    expect(response.status).toBe(401);
    expect(response.headers.get("Set-Cookie")).toBeNull();
  });

  it("discards cookies queued before an Auth transport exception", async () => {
    queueCookieBeforeSignInResult = true;
    signIn.mockRejectedValue(new Error("provider internal details"));

    const response = await POST(request(JSON.stringify({ email, password })));

    expect(response.status).toBe(503);
    expect(response.headers.get("Set-Cookie")).toBeNull();
  });

  it("keeps provider exceptions out of the response", async () => {
    signIn.mockRejectedValue(new Error("provider internal details"));
    const response = await POST(request(JSON.stringify({ email, password })));
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("provider internal details");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("fails closed when session cookie persistence throws", async () => {
    sessionCookieName = "sb-session\ninvalid";
    signIn.mockResolvedValue({
      data: { session, user: { id: approvedUserId } },
      error: null,
    });

    const response = await POST(request(JSON.stringify({ email, password })));

    expect(response.status).toBe(503);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ ok: false });
  });
});
