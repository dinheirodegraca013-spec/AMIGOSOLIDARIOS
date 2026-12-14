import { type NextRequest, NextResponse } from "next/server";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  readAuthJson,
} from "../../../../../lib/auth/http";
import { verifyTotpChallenge } from "../../../../../lib/auth/mfa";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!isAllowedAuthPostTransport(request) || !isAllowedAuthPost(request))
    return authResponse(403, { ok: false });
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? "",
    )
  ) {
    return authResponse(400, { ok: false });
  }
  const parsed = await readAuthJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const body = parsed.value;
  if (
    !body ||
    typeof body !== "object" ||
    !("factorId" in body) ||
    !("code" in body) ||
    typeof body.factorId !== "string" ||
    body.factorId.length !== 36 ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(body.factorId) ||
    typeof body.code !== "string" ||
    body.code.length !== 6 ||
    !/^[0-9]{6}$/.test(body.code)
  ) {
    return authResponse(400, { ok: false });
  }

  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const result = await verifyTotpChallenge(client, body.factorId, body.code);
    if (result.kind === "verified")
      return authResponse(200, { ok: true }, response);
    if (result.kind === "reauthenticate") {
      // Discard cookies queued by verify or refresh until AAL2 is confirmed.
      return authResponse(401, { ok: false });
    }
    if (result.kind === "unauthenticated")
      return authResponse(401, { ok: false }, response);
    if (result.kind === "rejected")
      return authResponse(403, { ok: false }, response);
    if (result.kind === "limited") return authResponse(429, { ok: false });
  } catch {
    // The Auth client may be unavailable before verification begins.
  }

  return authResponse(503, { ok: false });
}
