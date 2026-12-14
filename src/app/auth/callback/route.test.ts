import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { exchange, verifyOtp, getClaims, createClient, issueGrant } = vi.hoisted(
  () => ({
    exchange: vi.fn(),
    verifyOtp: vi.fn(),
    getClaims: vi.fn(),
    createClient: vi.fn(),
    issueGrant: vi.fn(),
  }),
);

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (load) => ({
  ...(await load<typeof import("next/server")>()),
  connection: vi.fn(),
}));
vi.mock("../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: createClient,
}));

const {
  GET = async (_request: NextRequest) => new Response(null, { status: 501 }),
} =
  (Object.values(import.meta.glob("./route.ts", { eager: true }))[0] as
    | typeof import("./route")
    | undefined) ?? {};
const { POST: recover = async (_request: NextRequest) => new Response(null) } =
  (Object.values(
    import.meta.glob("../../api/auth/recover/route.ts", { eager: true }),
  )[0] as typeof import("../../api/auth/recover/route") | undefined) ?? {};

const origin = "http://127.0.0.1:3000";
const host = "127.0.0.1:3000";
const email = "sigs-synthetic@example.org";
const approvedUserId = "27e22c10-9e4d-4af7-9861-417b72d291e0";
const authData = {
  session: { access_token: "synthetic-token" },
  user: { email, id: approvedUserId },
};
const flowId = "abcdefgh";

async function startRecovery() {
  const response = await recover(
    new NextRequest(`${origin}/api/auth/recover`, {
      method: "POST",
      headers: {
        Host: host,
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    }),
  );
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

function callback(query: string, cookie = "") {
  return GET(
    new NextRequest(`${origin}/auth/callback?${query}`, {
      headers: { Host: host, Cookie: cookie },
    }),
  );
}

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("SIGS_DEV_RECOVERY_EMAIL_APPROVED", "true");
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", email);
  vi.stubEnv("SIGS_DEV_RECOVERY_TEST_EMAIL", email);
  vi.stubEnv(
    "SIGS_DEV_RECOVERY_SIGNING_KEY",
    Buffer.alloc(32, 7).toString("base64url"),
  );
  exchange.mockReset().mockResolvedValue({
    data: { ...authData, redirectType: "recovery" },
    error: null,
  });
  verifyOtp.mockReset().mockResolvedValue({ data: authData, error: null });
  getClaims.mockReset().mockResolvedValue({
    data: {
      claims: { sub: approvedUserId, session_id: "synthetic-session" },
    },
    error: null,
  });
  issueGrant.mockReset();
  createClient.mockReset().mockReturnValue({
    rpc: issueGrant.mockResolvedValue({
      data: "721b7bbb-980f-4f01-b4ce-87ef9a7d35db",
      error: null,
    }),
    auth: {
      resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
      exchangeCodeForSession: exchange,
      verifyOtp,
      getClaims,
    },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("uses the PKCE flow identifier and immediately redirects to a clean url without logging", async () => {
  const log = vi.spyOn(console, "log");
  const warn = vi.spyOn(console, "warn");
  const error = vi.spyOn(console, "error");
  const response = await callback(
    `code=sensitive-pkce&sb_flow_id=${flowId}&next=%2Fupdate-password`,
    await startRecovery(),
  );
  expect(exchange).toHaveBeenCalledExactlyOnceWith("sensitive-pkce", {
    flowId,
  });
  expect(response.status).toBe(303);
  expect(response.headers.get("Location")).toBe("/update-password");
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(response.headers.get("Referrer-Policy")).toBe("no-referrer");
  expect(response.headers.has("Content-Type")).toBe(false);
  expect(await response.text()).toBe("");
  const responseHeaders = [...response.headers].flat().join(" ");
  expect(responseHeaders).not.toContain("sensitive-pkce");
  expect(responseHeaders).not.toContain(flowId);
  expect(response.headers.get("Set-Cookie")).toContain(
    "sigs-recovery-session=",
  );
  expect(response.headers.get("Set-Cookie")).toContain("HttpOnly");
  expect(log).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});

it("allows only a recovery OTP and requires the browser intent", async () => {
  const rejected = await callback("token_hash=sensitive-hash&type=recovery");
  expect(rejected.status).toBe(303);
  expect(rejected.headers.get("Location")).toBe("/");
  expect(verifyOtp).not.toHaveBeenCalled();

  const allowed = await callback(
    "token_hash=sensitive-hash&type=recovery",
    await startRecovery(),
  );
  expect(verifyOtp).toHaveBeenCalledExactlyOnceWith({
    token_hash: "sensitive-hash",
    type: "recovery",
  });
  expect(allowed.headers.get("Location")).toBe("/update-password");
});

it.each([
  "",
  "code=",
  "code=x&code=y",
  "code=x&token_hash=y&type=recovery",
  "code=x&type=signup",
  "token_hash=x&type=signup",
  "token_hash=x",
  "code=x&next=https%3A%2F%2Fevil.example",
  "code=x&next=%2F%2Fevil.example",
  "code=x&next=%2Fworkspace",
  "code=x&access_token=ignored",
  "code=x&sb_flow_id=bad",
])("rejects invalid callback input %s before any exchange", async (query) => {
  const response = await callback(query, await startRecovery());
  expect(response.status).toBe(303);
  expect(response.headers.get("Location")).toBe("/");
  expect(await response.text()).toBe("");
  expect(exchange).not.toHaveBeenCalled();
  expect(verifyOtp).not.toHaveBeenCalled();
});

it.each(["expired", "replayed", "throttled"])(
  "rejects %s codes without issuing a recovery cookie",
  async (message) => {
    exchange.mockResolvedValue({ data: null, error: { message } });
    const response = await callback(
      "code=sensitive-pkce",
      await startRecovery(),
    );
    expect(response.headers.get("Location")).toBe("/");
    expect(response.headers.get("Set-Cookie")).toBeNull();
  },
);

it("discards staged Supabase cookies when the PKCE exchange is not a recovery", async () => {
  const cookie = await startRecovery();
  exchange.mockResolvedValue({
    data: { ...authData, redirectType: null },
    error: null,
  });
  createClient.mockImplementationOnce((_request, response) => {
    response.cookies.set("sb-session", "unexpected");
    return { auth: { exchangeCodeForSession: exchange } };
  });
  const response = await callback("code=sensitive-pkce", cookie);
  expect(response.headers.get("Location")).toBe("/");
  expect(response.headers.get("Set-Cookie")).toBeNull();
});

it("does not issue a recovery marker if the one-time grant cannot be issued", async () => {
  const cookie = await startRecovery();
  createClient.mockImplementationOnce(() => ({
    rpc: vi
      .fn()
      .mockResolvedValue({ data: null, error: { message: "unavailable" } }),
    auth: { exchangeCodeForSession: exchange, getClaims },
  }));
  const response = await callback("code=synthetic", cookie);
  expect(response.headers.get("Location")).toBe("/");
  expect(response.headers.get("Set-Cookie")).toBeNull();
});

it("rejects recovery for a different Supabase user even with the approved email", async () => {
  const otherUserId = "94f8bc5a-c236-4071-9f07-12a8843abf25";
  exchange.mockResolvedValue({
    data: {
      ...authData,
      user: { email, id: otherUserId },
      redirectType: "recovery",
    },
    error: null,
  });
  getClaims.mockResolvedValue({
    data: {
      claims: { sub: otherUserId, session_id: "synthetic-session" },
    },
    error: null,
  });

  const response = await callback(
    `code=sensitive-pkce&sb_flow_id=${flowId}`,
    await startRecovery(),
  );

  expect(response.headers.get("Location")).toBe("/");
  expect(response.headers.get("Set-Cookie")).toBeNull();
  expect(issueGrant).not.toHaveBeenCalled();
});

it.each([undefined, "not-a-uuid"])(
  "fails closed when the approved test user ID is %s",
  async (configuredUserId) => {
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", configuredUserId);

    const response = await callback(
      `code=sensitive-pkce&sb_flow_id=${flowId}`,
      await startRecovery(),
    );

    expect(response.headers.get("Location")).toBe("/");
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(issueGrant).not.toHaveBeenCalled();
  },
);
