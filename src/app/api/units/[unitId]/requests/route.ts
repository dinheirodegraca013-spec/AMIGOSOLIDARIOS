import type { NextRequest } from "next/server";
import {
  authorizeRequests,
  authResponse,
  type RouteContext,
  validUuid,
} from "./shared";

export async function GET(request: NextRequest, context: RouteContext) {
  const { unitId: raw } = await context.params;
  if (!validUuid(raw) || request.nextUrl.searchParams.size !== 0)
    return authResponse(400, { ok: false });
  const checked = await authorizeRequests(request, raw.toLowerCase());
  // No database read path is enabled in this candidate; API permissions,
  // policies and grants remain intentionally absent pending homologation.
  return checked.denied;
}
