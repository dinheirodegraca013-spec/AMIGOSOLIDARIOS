import { AuthRetryableFetchError } from "@supabase/auth-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const module = Object.values(
  import.meta.glob("./mfa.ts", { eager: true }),
)[0] as typeof import("./mfa") | undefined;
const begin = module?.beginTotpEnrollment ?? (async () => null);
const verify = module?.verifyTotpChallenge ?? (async () => null);

const factorId = "4c4add60-8bcb-4ebd-a423-b90487cc66d5";
const userId = "11111111-1111-4111-8111-111111111111";
const sessionId = "synthetic-session";
const passwordClaims = {
  sub: userId,
  session_id: sessionId,
  amr: [{ method: "password", timestamp: 1 }],
};
const user = {
  id: userId,
  user_metadata: { role: "SUPER_ADMIN" },
  factors: [{ id: factorId, factor_type: "totp", status: "verified" }],
};
const auth = {
  getUser: vi.fn(),
  mfa: {
    enroll: vi.fn(),
    unenroll: vi.fn(),
    challenge: vi.fn(),
    verify: vi.fn(),
  },
  refreshSession: vi.fn(),
  getClaims: vi.fn(),
};
const client = { auth } as unknown as Parameters<
  typeof import("./mfa").beginTotpEnrollment
>[0];

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", userId);
  user.id = userId;
  auth.getUser.mockResolvedValue({ data: { user }, error: null });
  auth.mfa.enroll.mockResolvedValue({
    data: {
      id: factorId,
      type: "totp",
      totp: {
        qr_code: "data:image/svg+xml;utf-8,<svg/>",
        secret: "SYNTHETIC",
        uri: "otpauth://totp/test",
      },
    },
    error: null,
  });
  auth.mfa.unenroll.mockResolvedValue({
    data: { id: factorId },
    error: null,
  });
  auth.mfa.challenge.mockResolvedValue({
    data: {
      id: "new-challenge",
      type: "totp",
      expires_at: Date.now() / 1000 + 60,
    },
    error: null,
  });
  auth.mfa.verify.mockResolvedValue({
    data: { user, access_token: "verified", refresh_token: "verified-refresh" },
    error: null,
  });
  auth.refreshSession.mockResolvedValue({
    data: { session: { user, access_token: "refreshed" }, user },
    error: null,
  });
  auth.getClaims.mockImplementation(async (jwt?: string) => ({
    data: { claims: { ...passwordClaims, aal: jwt ? "aal2" : "aal1" } },
    error: null,
  }));
});

describe("TOTP enrollment", () => {
  it("rejects a different valid user before enrollment or challenge", async () => {
    user.id = "22222222-2222-4222-8222-222222222222";
    expect(await begin(client)).toEqual({ kind: "unauthenticated" });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "unauthenticated",
    });
    expect(auth.mfa.enroll).not.toHaveBeenCalled();
    expect(auth.mfa.challenge).not.toHaveBeenCalled();
  });

  it("fails closed when the approved user is unset or malformed for enrollment and challenge", async () => {
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", "invalid-uuid");
    expect(await begin(client)).toEqual({ kind: "unauthenticated" });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "unauthenticated",
    });
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", undefined);
    expect(await begin(client)).toEqual({ kind: "unauthenticated" });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "unauthenticated",
    });
    expect(auth.mfa.enroll).not.toHaveBeenCalled();
    expect(auth.mfa.challenge).not.toHaveBeenCalled();
  });

  it("rejects a missing user before creating a factor", async () => {
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect(await begin(client)).toEqual({ kind: "unauthenticated" });
    expect(auth.mfa.enroll).not.toHaveBeenCalled();
  });

  it("rejects a recovery session without a password authentication method", async () => {
    auth.getClaims.mockResolvedValue({
      data: {
        claims: { ...passwordClaims, amr: [{ method: "otp", timestamp: 1 }] },
      },
      error: null,
    });
    expect(await begin(client)).toEqual({ kind: "unauthenticated" });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "unauthenticated",
    });
    expect(auth.mfa.enroll).not.toHaveBeenCalled();
    expect(auth.mfa.challenge).not.toHaveBeenCalled();
  });

  it("returns only enrollment display material for a newly enrolled TOTP factor", async () => {
    auth.getUser.mockResolvedValue({
      data: { user: { ...user, factors: [] } },
      error: null,
    });
    expect(await begin(client)).toEqual({
      kind: "enrolled",
      factorId,
      qrCode: "data:image/svg+xml;utf-8,<svg/>",
      secret: "SYNTHETIC",
    });
    expect(auth.mfa.enroll).toHaveBeenCalledWith({
      factorType: "totp",
      issuer: "SIGS",
      friendlyName: expect.any(String),
    });
  });

  it("removes abandoned unverified TOTP factors before creating a replacement", async () => {
    const pendingId = "63f2eeb6-8dbe-4e8f-a772-49048ef76b0f";
    const secondPendingId = "6e0b6de7-c376-45d6-943f-af38a79923c3";
    auth.mfa.unenroll.mockResolvedValueOnce({
      data: { id: pendingId },
      error: null,
    });
    auth.mfa.unenroll.mockResolvedValueOnce({
      data: { id: secondPendingId },
      error: null,
    });
    auth.getUser.mockResolvedValue({
      data: {
        user: {
          ...user,
          factors: [
            { id: pendingId, factor_type: "totp", status: "unverified" },
            {
              id: secondPendingId,
              factor_type: "totp",
              status: "unverified",
            },
          ],
        },
      },
      error: null,
    });

    expect((await begin(client))?.kind).toBe("enrolled");
    expect(auth.mfa.unenroll).toHaveBeenCalledTimes(2);
    expect(auth.mfa.unenroll).toHaveBeenNthCalledWith(1, {
      factorId: pendingId,
    });
    expect(auth.mfa.unenroll).toHaveBeenCalledWith({
      factorId: secondPendingId,
    });
    expect(auth.mfa.enroll.mock.invocationCallOrder[0]).toBeGreaterThan(
      auth.mfa.unenroll.mock.invocationCallOrder[1],
    );
    expect(auth.mfa.enroll).toHaveBeenCalledOnce();
  });

  it("preserves unverified factors of other types", async () => {
    auth.getUser.mockResolvedValue({
      data: {
        user: {
          ...user,
          factors: [
            {
              id: factorId,
              factor_type: "phone",
              status: "unverified",
            },
          ],
        },
      },
      error: null,
    });

    expect((await begin(client))?.kind).toBe("enrolled");
    expect(auth.mfa.unenroll).not.toHaveBeenCalled();
  });

  it("does not create another factor when abandoned-factor cleanup fails", async () => {
    auth.getUser.mockResolvedValue({
      data: {
        user: {
          ...user,
          factors: [
            { id: factorId, factor_type: "totp", status: "unverified" },
          ],
        },
      },
      error: null,
    });
    auth.mfa.unenroll.mockResolvedValue({ data: null, error: { status: 503 } });

    expect(await begin(client)).toEqual({ kind: "unavailable" });
    expect(auth.mfa.enroll).not.toHaveBeenCalled();
  });

  it("reuses a verified factor without creating or exposing another secret", async () => {
    auth.getUser.mockResolvedValue({
      data: {
        user: {
          ...user,
          factors: [{ ...user.factors[0], status: "verified" }],
        },
      },
      error: null,
    });
    expect(await begin(client)).toEqual({ kind: "existing", factorId });
    expect(auth.mfa.enroll).not.toHaveBeenCalled();
  });
});

describe("TOTP challenge", () => {
  it("rejects a factor that does not belong to the authenticated user", async () => {
    expect(
      await verify(client, "63f2eeb6-8dbe-4e8f-a772-49048ef76b0f", "012345"),
    ).toEqual({
      kind: "rejected",
    });
    expect(auth.mfa.challenge).not.toHaveBeenCalled();
  });

  it("rejects an owned factor of another type", async () => {
    auth.getUser.mockResolvedValue({
      data: {
        user: {
          ...user,
          factors: [{ ...user.factors[0], factor_type: "phone" }],
        },
      },
      error: null,
    });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "rejected",
    });
    expect(auth.mfa.challenge).not.toHaveBeenCalled();
  });

  it("allows an unverified TOTP factor to complete enrollment", async () => {
    auth.getUser.mockResolvedValue({
      data: {
        user: {
          ...user,
          factors: [{ ...user.factors[0], status: "unverified" }],
        },
      },
      error: null,
    });

    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "verified",
    });
    expect(auth.mfa.challenge).toHaveBeenCalledExactlyOnceWith({ factorId });
    expect(auth.mfa.verify).toHaveBeenCalledExactlyOnceWith({
      factorId,
      challengeId: "new-challenge",
      code: "012345",
    });
  });

  it("distinguishes a missing challenge from an expired one", async () => {
    auth.mfa.challenge.mockResolvedValueOnce({ data: null, error: null });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "unavailable",
    });
    auth.mfa.challenge.mockResolvedValueOnce({
      data: { id: "expired", type: "totp", expires_at: 1 },
      error: null,
    });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "rejected",
    });
    expect(auth.mfa.verify).not.toHaveBeenCalled();
  });

  it.each(["mfa_verification_failed", "mfa_challenge_expired"])(
    "rejects provider error %s without refreshing",
    async (code) => {
      auth.mfa.verify.mockResolvedValue({ data: null, error: { code } });
      expect(await verify(client, factorId, "012345")).toEqual({
        kind: "rejected",
      });
      expect(auth.refreshSession).not.toHaveBeenCalled();
    },
  );

  it("requires verified AAL2 claims on the refreshed user's access token", async () => {
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "verified",
    });
    expect(auth.mfa.verify).toHaveBeenCalledWith({
      factorId,
      challengeId: "new-challenge",
      code: "012345",
    });
    expect(auth.refreshSession).toHaveBeenCalledExactlyOnceWith({
      refresh_token: "verified-refresh",
    });
    expect(auth.getClaims).toHaveBeenLastCalledWith("refreshed");
  });

  it("reports a provider outage before verify as unavailable", async () => {
    auth.mfa.challenge.mockResolvedValue({
      data: null,
      error: new AuthRetryableFetchError("provider unavailable", 503),
    });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "unavailable",
    });
    expect(auth.mfa.verify).not.toHaveBeenCalled();
  });

  it.each([
    new AuthRetryableFetchError("transport lost", 0),
    new AuthRetryableFetchError("upstream unavailable", 503),
    { status: 500, code: "unexpected_failure" },
    { status: 400, code: "unknown_response" },
  ])(
    "requires sign-in when verify returns an ambiguous error %#",
    async (error) => {
      auth.mfa.verify.mockResolvedValue({ data: null, error });
      expect(await verify(client, factorId, "012345")).toEqual({
        kind: "reauthenticate",
      });
      expect(auth.refreshSession).not.toHaveBeenCalled();
    },
  );

  it.each(["challenge", "verify"] as const)(
    "classifies %s throttling as attempt-limited",
    async (stage) => {
      auth.mfa[stage].mockResolvedValue({
        data: null,
        error: { status: 429, code: "over_request_rate_limit" },
      });
      expect(await verify(client, factorId, "012345")).toEqual({
        kind: "limited",
      });
      expect(auth.refreshSession).not.toHaveBeenCalled();
    },
  );

  it("requires a new sign-in when Auth refresh throws after verification", async () => {
    auth.refreshSession.mockRejectedValue(
      new Error("refresh transport failed"),
    );
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "reauthenticate",
    });
  });

  it("fails when the refreshed access token remains at AAL1", async () => {
    auth.getClaims.mockResolvedValue({
      data: { claims: { ...passwordClaims, aal: "aal1" } },
      error: null,
    });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "reauthenticate",
    });
  });

  it("fails when the refreshed claims belong to a different session", async () => {
    auth.getClaims
      .mockResolvedValueOnce({ data: { claims: passwordClaims }, error: null })
      .mockResolvedValueOnce({
        data: {
          claims: {
            ...passwordClaims,
            session_id: "other-session",
            aal: "aal2",
          },
        },
        error: null,
      });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "reauthenticate",
    });
  });

  it("fails when the refreshed claims belong to a different user", async () => {
    auth.getClaims
      .mockResolvedValueOnce({ data: { claims: passwordClaims }, error: null })
      .mockResolvedValueOnce({
        data: { claims: { ...passwordClaims, sub: "other-user", aal: "aal2" } },
        error: null,
      });
    expect(await verify(client, factorId, "012345")).toEqual({
      kind: "reauthenticate",
    });
  });
});
