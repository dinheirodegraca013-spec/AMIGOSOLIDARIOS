import { type NextRequest, NextResponse } from "next/server";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
} from "../../../../../lib/auth/http";
import { beginTotpEnrollment } from "../../../../../lib/auth/mfa";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!isAllowedAuthPostTransport(request) || !isAllowedAuthPost(request))
    return authResponse(403, { ok: false });

  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const result = await beginTotpEnrollment(client);
    if (result.kind === "unauthenticated")
      return authResponse(401, { ok: false }, response);
    if (result.kind === "existing") {
      const body = { ok: true, factorId: result.factorId };
      return authResponse(200, body, response);
    }
    if (result.kind === "enrolled") {
      const body = {
        ok: true,
        factorId: result.factorId,
        qrCode: result.qrCode,
        secret: result.secret,
      };
      return authResponse(200, body, response);
    }
  } catch {
    // Keep provider details and enrollment material out of logs and failures.
  }

  return authResponse(503, { ok: false }, response);
}
