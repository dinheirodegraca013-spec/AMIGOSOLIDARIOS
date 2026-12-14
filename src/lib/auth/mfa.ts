import "server-only";

import { randomUUID } from "node:crypto";
import type { createSupabaseRouteHandlerClient } from "../supabase/server";
import { isApprovedSyntheticUser } from "./synthetic-user";

type Auth = ReturnType<typeof createSupabaseRouteHandlerClient>["auth"];
type MfaFailure = {
  kind:
    | "unauthenticated"
    | "unavailable"
    | "rejected"
    | "reauthenticate"
    | "limited";
};

export async function readMfaSession(auth: Auth) {
  const identity = await auth.getUser();
  if (
    identity.error ||
    !identity.data.user ||
    identity.data.user.is_anonymous ||
    !isApprovedSyntheticUser(identity.data.user.id)
  )
    return;

  const { data, error } = await auth.getClaims();
  const claims = data?.claims;
  if (
    error ||
    claims?.sub !== identity.data.user.id ||
    !claims.session_id ||
    !claims.amr?.some((entry) =>
      typeof entry === "string"
        ? entry === "password"
        : entry.method === "password",
    )
  ) {
    return;
  }

  // Recovery uses a separate OTP/PKCE session, even for the same account.
  return { user: identity.data.user, sessionId: claims.session_id };
}

export async function beginTotpEnrollment({
  auth,
}: ReturnType<typeof createSupabaseRouteHandlerClient>): Promise<
  | { kind: "enrolled"; factorId: string; qrCode: string; secret: string }
  | { kind: "existing"; factorId: string }
  | MfaFailure
> {
  const session = await readMfaSession(auth);
  if (!session) return { kind: "unauthenticated" };

  const existing = session.user.factors?.find(
    (factor) => factor.factor_type === "totp" && factor.status === "verified",
  );
  if (existing) return { kind: "existing", factorId: existing.id };

  const abandoned = session.user.factors?.filter(
    (factor) => factor.factor_type === "totp" && factor.status === "unverified",
  );
  for (const factor of abandoned ?? []) {
    const removed = await auth.mfa.unenroll({ factorId: factor.id });
    if (removed.error || removed.data?.id !== factor.id)
      return { kind: "unavailable" };
  }

  const { data, error } = await auth.mfa.enroll({
    factorType: "totp",
    issuer: "SIGS",
    friendlyName: `SIGS ${randomUUID()}`,
  });
  if (error || !data?.id || !data.totp?.qr_code || !data.totp.secret)
    return { kind: "unavailable" };

  return {
    kind: "enrolled",
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
  };
}

function classifyChallengeError(
  error: { status?: number; code?: string },
  uncertain: "unavailable" | "reauthenticate",
): MfaFailure {
  if (error.status === 0 || (error.status ?? 0) >= 500)
    return { kind: uncertain };
  if (error.status === 429 || error.code === "over_request_rate_limit")
    return { kind: "limited" };
  if (
    error.code === "mfa_challenge_expired" ||
    error.code === "mfa_verification_failed"
  ) {
    return { kind: "rejected" };
  }
  return { kind: uncertain };
}

export async function verifyTotpChallenge(
  { auth }: ReturnType<typeof createSupabaseRouteHandlerClient>,
  factorId: string,
  code: string,
): Promise<{ kind: "verified" } | MfaFailure> {
  const session = await readMfaSession(auth);
  if (!session) return { kind: "unauthenticated" };
  if (
    !session.user.factors?.some(
      (factor) => factor.id === factorId && factor.factor_type === "totp",
    )
  ) {
    return { kind: "rejected" };
  }

  const challenge = await auth.mfa.challenge({ factorId });
  if (challenge.error)
    return classifyChallengeError(challenge.error, "unavailable");
  if (
    challenge.data?.type !== "totp" ||
    !challenge.data.id ||
    !Number.isFinite(challenge.data.expires_at)
  ) {
    return { kind: "unavailable" };
  }
  if (challenge.data.expires_at <= Date.now() / 1000)
    return { kind: "rejected" };

  try {
    const verified = await auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      code,
    });
    // An unconfirmed verify result may still have rotated the original session.
    if (verified.error)
      return classifyChallengeError(verified.error, "reauthenticate");
    if (
      verified.data?.user?.id !== session.user.id ||
      !verified.data.refresh_token
    ) {
      return { kind: "reauthenticate" };
    }

    const refreshed = await auth.refreshSession({
      refresh_token: verified.data.refresh_token,
    });
    const accessToken = refreshed.data.session?.access_token;
    if (refreshed.error || !accessToken) return { kind: "reauthenticate" };

    const { data, error } = await auth.getClaims(accessToken);
    if (
      error ||
      data?.claims.aal !== "aal2" ||
      data.claims.sub !== session.user.id ||
      data.claims.session_id !== session.sessionId
    ) {
      return { kind: "reauthenticate" };
    }

    return { kind: "verified" };
  } catch {
    // Verify may already have rotated the original refresh token.
    return { kind: "reauthenticate" };
  }
}

export async function verifyRecoveryTotpChallenge(
  { auth }: ReturnType<typeof createSupabaseRouteHandlerClient>,
  factorId: string,
  code: string,
  expected: { userId: string; sessionId: string; email: string },
): Promise<{ kind: "verified" } | MfaFailure> {
  const identity = await auth.getUser();
  const user = identity.data.user;
  if (
    identity.error ||
    user?.id !== expected.userId ||
    user.email?.toLowerCase() !== expected.email.toLowerCase() ||
    !isApprovedSyntheticUser(user.id) ||
    !user.factors?.some(
      (factor) =>
        factor.id === factorId &&
        factor.factor_type === "totp" &&
        factor.status === "verified",
    )
  )
    return { kind: "unauthenticated" };

  const claimsResult = await auth.getClaims();
  const claims = claimsResult.data?.claims;
  if (
    claimsResult.error ||
    claims?.sub !== expected.userId ||
    claims.session_id !== expected.sessionId ||
    !claims.amr?.some((entry) =>
      typeof entry === "string"
        ? entry === "recovery"
        : entry.method === "recovery",
    )
  )
    return { kind: "unauthenticated" };

  const challenge = await auth.mfa.challenge({ factorId });
  if (challenge.error)
    return classifyChallengeError(challenge.error, "unavailable");
  if (
    challenge.data?.type !== "totp" ||
    !challenge.data.id ||
    !Number.isFinite(challenge.data.expires_at)
  )
    return { kind: "unavailable" };
  if (challenge.data.expires_at <= Date.now() / 1000)
    return { kind: "rejected" };

  try {
    const verified = await auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      code,
    });
    if (verified.error)
      return classifyChallengeError(verified.error, "reauthenticate");
    if (
      verified.data?.user?.id !== expected.userId ||
      !verified.data.refresh_token
    )
      return { kind: "reauthenticate" };

    const refreshed = await auth.refreshSession({
      refresh_token: verified.data.refresh_token,
    });
    const accessToken = refreshed.data.session?.access_token;
    if (refreshed.error || !accessToken) return { kind: "reauthenticate" };

    const aal2 = await auth.getClaims(accessToken);
    if (
      aal2.error ||
      aal2.data?.claims.aal !== "aal2" ||
      aal2.data.claims.sub !== expected.userId ||
      aal2.data.claims.session_id !== expected.sessionId
    )
      return { kind: "reauthenticate" };

    return { kind: "verified" };
  } catch {
    return { kind: "reauthenticate" };
  }
}
