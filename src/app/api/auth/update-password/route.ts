import { type NextRequest, NextResponse } from "next/server";
import {
  authResponse,
  isAllowedAuthPost,
  readAuthJson,
} from "../../../../lib/auth/http";
import { isRecoveryPassword } from "../../../../lib/auth/password-policy";
import {
  clearRecoverySession,
  readRecoveryConfig,
  readRecoveryIdentity,
  readRecoverySession,
  recoverySessionCookie,
} from "../../../../lib/auth/recovery";
import { isApprovedSyntheticUser } from "../../../../lib/auth/synthetic-user";
import { createSupabaseRouteHandlerClient } from "../../../../lib/supabase/server";

async function endRecoverySession(
  client: ReturnType<typeof createSupabaseRouteHandlerClient>,
  response: NextResponse,
  config: NonNullable<ReturnType<typeof readRecoveryConfig>>,
) {
  clearRecoverySession(response, config);
  try {
    await client.auth.signOut({ scope: "local" });
  } catch {
    // Local cookie removal is attempted before server revocation; keep errors generic.
  }
}

export async function POST(request: NextRequest) {
  if (!isAllowedAuthPost(request)) return authResponse(403, { ok: false });
  const parsed = await readAuthJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const body = parsed.value;
  if (
    !body ||
    typeof body !== "object" ||
    !("password" in body) ||
    !isRecoveryPassword(body.password)
  ) {
    return authResponse(400, { ok: false });
  }
  const config = readRecoveryConfig();
  if (!config) return authResponse(401, { ok: false });
  const marker = readRecoverySession(
    request.cookies.get(recoverySessionCookie)?.value,
    config,
  );
  if (!marker || !isApprovedSyntheticUser(marker.userId))
    return authResponse(401, { ok: false });

  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const verified = await client.auth.getClaims();
    const identity = readRecoveryIdentity(verified.data?.claims);
    if (
      verified.error ||
      identity?.userId !== marker.userId ||
      identity.sessionId !== marker.sessionId
    ) {
      return authResponse(401, { ok: false }, response);
    }
    const { data, error } = await client.auth.getUser();
    if (
      error ||
      data.user?.id !== marker.userId ||
      data.user.email?.toLowerCase() !== config.recipient
    ) {
      return authResponse(401, { ok: false }, response);
    }
    if (
      data.user.factors?.some(
        (factor) =>
          factor.factor_type === "totp" && factor.status === "verified",
      ) &&
      verified.data?.claims.aal !== "aal2"
    ) {
      return authResponse(403, { ok: false }, response);
    }
    // Once claiming begins, any uncertain result is terminal for this link.
    try {
      const claim = await client.rpc("sigs_recovery_claim", {
        grant_id: marker.grantId,
      });
      if (claim.error || claim.data !== true) {
        await endRecoverySession(client, response, config);
        return authResponse(409, { ok: false }, response);
      }
      const updated = await client.auth.updateUser({ password: body.password });
      if (updated.error || updated.data.user?.id !== marker.userId) {
        await endRecoverySession(client, response, config);
        return authResponse(409, { ok: false }, response);
      }
    } catch {
      await endRecoverySession(client, response, config);
      return authResponse(409, { ok: false }, response);
    }
    try {
      await client.rpc("sigs_recovery_consume", { grant_id: marker.grantId });
    } catch {
      // Claimed grants cannot be reused, even if cleanup is unavailable.
    }
    await endRecoverySession(client, response, config);
    return authResponse(200, { ok: true }, response);
  } catch {
    return authResponse(503, { ok: false });
  }
}
