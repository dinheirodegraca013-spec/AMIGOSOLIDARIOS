import { type NextRequest, NextResponse } from "next/server";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  readAuthJson,
} from "../../../../../../lib/auth/http";
import { verifyRecoveryTotpChallenge } from "../../../../../../lib/auth/mfa";
import {
  readRecoveryConfig,
  readRecoverySession,
  recoverySessionCookie,
} from "../../../../../../lib/auth/recovery";
import { getApprovedSyntheticUserId } from "../../../../../../lib/auth/synthetic-user";
import { createSupabaseRouteHandlerClient } from "../../../../../../lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!isAllowedAuthPostTransport(request) || !isAllowedAuthPost(request))
    return authResponse(403, { ok: false });
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? "",
    )
  )
    return authResponse(400, { ok: false });

  const parsed = await readAuthJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const body = parsed.value;
  if (
    !body ||
    typeof body !== "object" ||
    !("factorId" in body) ||
    !("code" in body) ||
    typeof body.factorId !== "string" ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(body.factorId) ||
    typeof body.code !== "string" ||
    !/^[0-9]{6}$/.test(body.code)
  )
    return authResponse(400, { ok: false });

  const config = readRecoveryConfig();
  if (!config) return authResponse(401, { ok: false });
  const marker = readRecoverySession(
    request.cookies.get(recoverySessionCookie)?.value,
    config,
  );
  if (!marker || marker.userId !== getApprovedSyntheticUserId())
    return authResponse(401, { ok: false });

  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const result = await verifyRecoveryTotpChallenge(
      client,
      body.factorId,
      body.code,
      {
        userId: marker.userId,
        sessionId: marker.sessionId,
        email: config.recipient,
      },
    );
    if (result.kind === "verified")
      return authResponse(200, { ok: true }, response);
    if (result.kind === "unauthenticated" || result.kind === "reauthenticate")
      return authResponse(401, { ok: false });
    if (result.kind === "rejected") return authResponse(403, { ok: false });
    if (result.kind === "limited") return authResponse(429, { ok: false });
  } catch {
    // Discard cookies unless the refreshed recovery session is confirmed AAL2.
  }
  return authResponse(503, { ok: false });
}
