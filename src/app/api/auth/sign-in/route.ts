import { type NextRequest, NextResponse } from "next/server";
import {
  authResponse,
  isAllowedAuthPost,
  readAuthJson,
} from "../../../../lib/auth/http";
import {
  getApprovedSyntheticUserEmail,
  getApprovedSyntheticUserId,
} from "../../../../lib/auth/synthetic-user";
import { createSupabaseRouteHandlerClient } from "../../../../lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!isAllowedAuthPost(request)) return authResponse(403, { ok: false });
  const approvedUserId = getApprovedSyntheticUserId();
  if (!approvedUserId) return authResponse(401, { ok: false });
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? "",
    )
  ) {
    return authResponse(400, { ok: false });
  }
  const parsed = await readAuthJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const data = parsed.value;
  if (
    !data ||
    typeof data !== "object" ||
    !("email" in data) ||
    !("password" in data) ||
    typeof data.email !== "string" ||
    typeof data.password !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
    data.email.length > 254 ||
    data.password.length === 0 ||
    data.password.length > 4096
  ) {
    return authResponse(400, { ok: false });
  }
  const approvedEmail = getApprovedSyntheticUserEmail();
  if (!approvedEmail || data.email.trim().toLowerCase() !== approvedEmail)
    return authResponse(401, { ok: false });
  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const { data: result, error } = await client.auth.signInWithPassword({
      email: data.email.trim().toLowerCase(),
      password: data.password,
    });
    if (error) {
      const rateLimited =
        error.status === 429 || error.code === "over_request_rate_limit";
      if (rateLimited) return authResponse(429, { ok: false });

      const temporarilyUnavailable =
        error.status === 0 ||
        error.status === undefined ||
        (error.status !== undefined && error.status >= 500);
      return authResponse(temporarilyUnavailable ? 503 : 401, {
        ok: false,
      });
    }
    if (!result.session) return authResponse(401, { ok: false });
    if (result.user?.id?.toLowerCase() !== approvedUserId)
      return authResponse(401, { ok: false });
    return authResponse(200, { ok: true }, response);
  } catch {
    return authResponse(503, { ok: false });
  }
}
