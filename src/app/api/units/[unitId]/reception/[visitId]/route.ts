import type { NextRequest } from "next/server";
import {
  authJson,
  authorizeReception,
  authResponse,
  dbFailure,
  jsonContentType,
  type RouteContext,
  validUuid,
} from "../shared";

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { unitId: rawUnitId, visitId: rawVisitId } = await context.params;
  if (
    !validUuid(rawUnitId) ||
    !validUuid(rawVisitId) ||
    request.nextUrl.searchParams.size !== 0 ||
    !jsonContentType(request)
  )
    return authResponse(400, { ok: false });
  const parsed = await authJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const body: unknown = parsed.value;
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body) ||
    Object.keys(body).length !== 0
  )
    return authResponse(400, { ok: false });
  const unitId = rawUnitId.toLowerCase();
  const visitId = rawVisitId.toLowerCase();
  const checked = await authorizeReception(request, unitId, "write");
  if ("denied" in checked) return checked.denied;
  try {
    const { data, error } = await checked.client.rpc(
      "sigs_reception_visit_checkout",
      { p_visit_id: visitId, p_unit_id: unitId },
    );
    if (error) return dbFailure(error, checked.response);
    if (data !== visitId)
      return authResponse(503, { ok: false }, checked.response);
    return authResponse(200, { ok: true, id: visitId }, checked.response);
  } catch {
    return authResponse(503, { ok: false }, checked.response);
  }
}

