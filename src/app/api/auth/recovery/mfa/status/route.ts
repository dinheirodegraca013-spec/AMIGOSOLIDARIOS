import { type NextRequest, NextResponse } from "next/server";
import {
  authResponse,
  hasAuthRequestOrigin,
} from "../../../../../../lib/auth/http";
import {
  readRecoveryConfig,
  readRecoverySession,
  recoverySessionCookie,
} from "../../../../../../lib/auth/recovery";
import { getApprovedSyntheticUserId } from "../../../../../../lib/auth/synthetic-user";
import { createSupabaseRouteHandlerClient } from "../../../../../../lib/supabase/server";

export async function GET(request: NextRequest) {
  const config = readRecoveryConfig();
  if (
    !config ||
    !hasAuthRequestOrigin(request, config.origin) ||
    (request.headers.get("origin") !== null &&
      request.headers.get("origin") !== config.origin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return authResponse(403, { ok: false });
  const marker = readRecoverySession(
    request.cookies.get(recoverySessionCookie)?.value,
    config,
  );
  if (!marker || marker.userId !== getApprovedSyntheticUserId())
    return authResponse(401, { ok: false });

  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const identity = await client.auth.getUser();
    const claims = await client.auth.getClaims();
    const user = identity.data.user;
    if (
      identity.error ||
      claims.error ||
      user?.id !== marker.userId ||
      user.email?.toLowerCase() !== config.recipient ||
      claims.data?.claims.sub !== marker.userId ||
      claims.data.claims.session_id !== marker.sessionId
    )
      return authResponse(401, { ok: false }, response);

    const mfaFactors =
      claims.data.claims.aal === "aal2"
        ? []
        : (user.factors ?? [])
            .filter(
              (factor) =>
                factor.factor_type === "totp" && factor.status === "verified",
            )
            .map((factor) => ({
              id: factor.id,
              label: factor.friendly_name || "Aplicativo autenticador",
            }));
    return authResponse(200, { ok: true, mfaFactors }, response);
  } catch {
    return authResponse(503, { ok: false });
  }
}
