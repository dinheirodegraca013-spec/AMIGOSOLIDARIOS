import { NextRequest, type NextResponse } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { createClient, getClaims, getUser, updateUser, signOut, rpc } =
  vi.hoisted(() => ({
    createClient: vi.fn(),
    getClaims: vi.fn(),
    getUser: vi.fn(),
    updateUser: vi.fn(),
    signOut: vi.fn(),
    rpc: vi.fn(),
  }));

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (load) => ({
  ...(await load<typeof import("next/server")>()),
  connection: vi.fn(),
}));
vi.mock("../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: createClient,
}));

const absent = async (_request: NextRequest) =>
  new Response(null, { status: 501 });
const { POST = absent } =
  (Object.values(import.meta.glob("./route.ts", { eager: true }))[0] as
    | typeof import("./route")
    | undefined) ?? {};
const { POST: recover = absent } =
  (Object.values(import.meta.glob("../recover/route.ts", { eager: true }))[0] as
    | typeof import("../recover/route")
    | undefined) ?? {};
const { GET: callback = absent } =
  (Object.values(
    import.meta.glob("../../../auth/callback/route.ts", { eager: true }),
  )[0] as typeof import("../../../auth/callback/route") | undefined) ?? {};

const origin = "http://127.0.0.1:3000";
const host = "127.0.0.1:3000";
const email = "sigs-synthetic@example.org";
const approvedUserId = "27e22c10-9e4d-4af7-9861-417b72d291e0";
const user = { id: approvedUserId, email };
const claims = { sub: user.id, session_id: "synthetic-session" };
const password = "nova senha sintetica";
const headers = {
  Host: host,
  Origin: origin,
  "Content-Type": "application/json",
};
const authData = {
  session: { access_token: "synthetic-token" },
  user,
  redirectType: "recovery",
};

function update(cookie: string, value = password) {
  return POST(
    new NextRequest(`${origin}/api/auth/update-password`, {
      method: "POST",
      headers: { ...headers, Cookie: cookie },
      body: JSON.stringify({ password: value }),
    }),
  );
}

async function getRecoveryCookie() {
  const started = await recover(
    new NextRequest(`${origin}/api/auth/recover`, {
      method: "POST",
      headers,
      body: JSON.stringify({ email }),
    }),
  );
  const cookie = started.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  const verified = await callback(
    new NextRequest(`${origin}/auth/callback?code=synthetic`, {
      headers: { Host: host, Cookie: cookie },
    }),
  );
  return (
    verified.headers
      .getSetCookie()
      .find((value) => value.startsWith("sigs-recovery-session="))
      ?.split(";")[0] ?? ""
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
  getClaims.mockReset().mockResolvedValue({ data: { claims }, error: null });
  getUser.mockReset().mockResolvedValue({ data: { user }, error: null });
  updateUser.mockReset().mockResolvedValue({ data: { user }, error: null });
  signOut.mockReset().mockResolvedValue({ error: null });
  let active = true;
  rpc.mockReset().mockImplementation(async (name: string) => {
    if (name === "sigs_recovery_issue")
      return { data: "721b7bbb-980f-4f01-b4ce-87ef9a7d35db", error: null };
    if (name === "sigs_recovery_claim") {
      const claimed = active;
      active = false;
      return { data: claimed, error: null };
    }
    return { data: true, error: null };
  });
  createClient
    .mockReset()
    .mockImplementation((_request: unknown, response: NextResponse) => ({
      rpc,
      auth: {
        resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
        exchangeCodeForSession: vi
          .fn()
          .mockResolvedValue({ data: authData, error: null }),
        getUser,
        getClaims,
        updateUser,
        signOut: async (options: unknown) => {
          response.cookies.set("sb-dev-project-auth-token", "", {
            maxAge: 0,
            path: "/",
          });
          return signOut(options);
        },
      },
    }));
});

it("allows only one password mutation for concurrent and repeated uses", async () => {
  const cookie = await getRecoveryCookie();
  const responses = await Promise.all([update(cookie), update(cookie)]);
  expect(responses.map((response) => response.status).sort()).toEqual([
    200, 409,
  ]);
  expect((await update(cookie)).status).toBe(409);
  expect(updateUser).toHaveBeenCalledTimes(1);
});

it("rejects a recovery marker when its user is no longer the approved test account", async () => {
  const cookie = await getRecoveryCookie();
  vi.stubEnv(
    "SIGS_DEV_AUTH_TEST_USER_ID",
    "94f8bc5a-c236-4071-9f07-12a8843abf25",
  );

  const response = await update(cookie);

  expect(response.status).toBe(401);
  expect(rpc).not.toHaveBeenCalledWith(
    "sigs_recovery_claim",
    expect.anything(),
  );
  expect(updateUser).not.toHaveBeenCalled();
});

it("fails closed when claim or password outcome is uncertain", async () => {
  const cookie = await getRecoveryCookie();
  rpc.mockImplementationOnce(async () => {
    throw new Error("claim network");
  });
  const claimFailure = await update(cookie);
  expect(claimFailure.status).toBe(409);
  expect(claimFailure.headers.getSetCookie()).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/sigs-recovery-session=;.*Max-Age=0/),
      expect.stringMatching(/sb-dev-project-auth-token=;.*Max-Age=0/),
    ]),
  );
  expect(signOut).toHaveBeenCalledExactlyOnceWith({ scope: "local" });
  expect(updateUser).not.toHaveBeenCalled();
  updateUser.mockRejectedValueOnce(new Error("network uncertain"));
  expect((await update(cookie)).status).toBe(409);
  expect(signOut).toHaveBeenCalledTimes(2);
  expect((await update(cookie)).status).toBe(409);
  expect(updateUser).toHaveBeenCalledTimes(1);
});

it("does not reuse a claim after a definite provider rejection", async () => {
  const cookie = await getRecoveryCookie();
  updateUser.mockResolvedValueOnce({
    data: { user: null },
    error: { message: "rejected" },
  });
  expect((await update(cookie)).status).toBe(409);
  expect(signOut).toHaveBeenCalledExactlyOnceWith({ scope: "local" });
  expect((await update(cookie)).status).toBe(409);
  expect(updateUser).toHaveBeenCalledTimes(1);
});

it("keeps local cookie deletion when sign-out cannot confirm revocation", async () => {
  const cookie = await getRecoveryCookie();
  rpc.mockImplementationOnce(async () => ({ data: false, error: null }));
  signOut.mockRejectedValueOnce(new Error("revocation unavailable"));

  const response = await update(cookie);

  expect(response.status).toBe(409);
  expect(response.headers.getSetCookie()).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/sigs-recovery-session=;.*Max-Age=0/),
      expect.stringMatching(/sb-dev-project-auth-token=;.*Max-Age=0/),
    ]),
  );
  expect(JSON.stringify(await response.json())).not.toContain(
    "revocation unavailable",
  );
});

it("rejects replay when the claim was applied before its response was lost", async () => {
  const cookie = await getRecoveryCookie();
  let claimed = false;
  rpc.mockImplementation(async (name: string) => {
    if (name === "sigs_recovery_claim" && !claimed) {
      claimed = true;
      throw new Error("response lost after claim");
    }
    return { data: false, error: null };
  });
  expect((await update(cookie)).status).toBe(409);
  expect((await update(cookie)).status).toBe(409);
  expect(updateUser).not.toHaveBeenCalled();
});

it("keeps the grant consumed if local sign-out returns an error", async () => {
  const cookie = await getRecoveryCookie();
  signOut.mockResolvedValueOnce({ error: { message: "revoke failed" } });
  expect((await update(cookie)).status).toBe(200);
  expect((await update(cookie)).status).toBe(409);
  expect(updateUser).toHaveBeenCalledTimes(1);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("updates the password only for the verified recovery session, clears its lease, and signs out locally", async () => {
  const cookie = await getRecoveryCookie();
  expect(cookie).toContain("sigs-recovery-session=");
  const response = await update(cookie);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  expect(response.headers.get("Set-Cookie")).toMatch(
    /sigs-recovery-session=;.*Max-Age=0/,
  );
  expect(response.headers.getSetCookie()).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/sb-dev-project-auth-token=;.*Max-Age=0/),
    ]),
  );
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(getUser).toHaveBeenCalled();
  expect(updateUser).toHaveBeenCalledExactlyOnceWith({ password });
  expect(signOut).toHaveBeenCalledExactlyOnceWith({ scope: "local" });
});

it("denies ordinary sessions, tampered markers, expired markers, and a different provider session", async () => {
  vi.useFakeTimers();
  const cookie = await getRecoveryCookie();
  expect((await update("")).status).toBe(401);
  expect((await update(`${cookie}altered`)).status).toBe(401);
  getClaims.mockResolvedValueOnce({
    data: { claims: { ...claims, session_id: "other-session" } },
    error: null,
  });
  expect((await update(cookie)).status).toBe(401);
  vi.setSystemTime(Date.now() + 30 * 60 * 1000);
  expect((await update(cookie)).status).toBe(401);
  expect(updateUser).not.toHaveBeenCalled();
});

it("denies a session that Supabase no longer recognizes, and enforces the local password floor", async () => {
  const cookie = await getRecoveryCookie();
  expect((await update(cookie, "short")).status).toBe(400);
  getUser.mockResolvedValueOnce({
    data: { user: null },
    error: { message: "removed" },
  });
  expect((await update(cookie)).status).toBe(401);
  expect(updateUser).not.toHaveBeenCalled();
});
