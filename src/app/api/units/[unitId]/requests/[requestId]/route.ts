import type { NextRequest } from "next/server";
import {
  authorizeRequests,
  authResponse,
  type RouteContext,
  validUuid,
} from "../shared";

export async function GET(request: NextRequest, context: RouteContext) {
  const { unitId: raw, requestId } = await context.params;
  if (
    !validUuid(raw) ||
    !validUuid(requestId) ||
    request.nextUrl.searchParams.size !== 0
  )
    return authResponse(400, { ok: false });
  const checked = await authorizeRequests(request, raw.toLowerCase(), "read");
  if ("denied" in checked) return checked.denied;
  return authResponse(403, { ok: false }, checked.response);
}
