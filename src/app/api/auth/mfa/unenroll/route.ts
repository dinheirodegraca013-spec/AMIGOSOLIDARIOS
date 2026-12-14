import { type NextRequest, NextResponse } from "next/server";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  readAuthJson,
} from "../../../../../lib/auth/http";
import { readMfaSession } from "../../../../../lib/auth/mfa";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

const factorIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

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
    typeof body.factorId !== "string" ||
    !factorIdPattern.test(body.factorId)
  ) {
    return authResponse(400, { ok: false });
  }

  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const session = await readMfaSession(client.auth);
    if (!session) return authResponse(401, { ok: false }, response);

    const factor = session.user.factors?.find(
      (candidate) => candidate.id === body.factorId,
    );
    if (factor?.factor_type !== "totp" || factor.status !== "unverified") {
      return authResponse(409, { ok: false }, response);
    }

    const result = await client.auth.mfa.unenroll({ factorId: body.factorId });
    if (result.error || result.data?.id !== body.factorId)
      return authResponse(503, { ok: false }, response);

    return authResponse(200, { ok: true }, response);
  } catch {
    return authResponse(503, { ok: false }, response);
  }
}
