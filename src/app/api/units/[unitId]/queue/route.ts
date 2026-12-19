import type { NextRequest } from "next/server";
import {
  authorizeQueue,
  authResponse,
  dbFailure,
  exactObject,
  jsonContentType,
  parseJson,
  type RouteContext,
  validUuid,
} from "./shared";

type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const paramsFor = async (context: RouteContext) => context.params;
type QueueCursor = { arrivedAt: string; id: string };
const cursorTimestampPattern =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;
function queryFrom(
  request: NextRequest,
): { departmentId: string; cursor: QueueCursor | null } | null {
  const values = request.nextUrl.searchParams.getAll("departmentId");
  const params = request.nextUrl.searchParams;
  const cursorTimes = params.getAll("cursorArrivedAt");
  const cursorIds = params.getAll("cursorId");
  if (
    values.length !== 1 ||
    !validUuid(values[0]) ||
    params.size !== (cursorTimes.length || cursorIds.length ? 3 : 1) ||
    cursorTimes.length !== cursorIds.length ||
    cursorTimes.length > 1 ||
    cursorIds.length > 1
  )
    return null;
  if (cursorTimes.length === 0)
    return { departmentId: values[0].toLowerCase(), cursor: null };
  if (
    !cursorTimestampPattern.test(cursorTimes[0]) ||
    !Number.isFinite(Date.parse(cursorTimes[0])) ||
    !validUuid(cursorIds[0])
  )
    return null;
  return {
    departmentId: values[0].toLowerCase(),
    cursor: { arrivedAt: cursorTimes[0], id: cursorIds[0].toLowerCase() },
  };
}

export async function GET(request: NextRequest, context: RouteContext) {
  const unitId = (await paramsFor(context)).unitId;
  const query = queryFrom(request);
  if (!validUuid(unitId) || !query) return authResponse(400, { ok: false });
  const unit = unitId.toLowerCase();
  const { departmentId, cursor } = query;
  const checked = await authorizeQueue(request, unit, departmentId, "read");
  if ("denied" in checked) return checked.denied;
  const { client, response, canManage } = checked.access;
  try {
    const { data, error } = await client.rpc("sigs_queue_list_page", {
      p_unit_id: unit,
      p_department_id: departmentId,
      p_after_arrived_at: cursor?.arrivedAt ?? null,
      p_after_id: cursor?.id ?? null,
    });
    if (
      error ||
      !Array.isArray(data) ||
      data.length > 51 ||
      !data.every(
        (row: unknown) =>
          isRow(row) &&
          validUuid(row.id) &&
          validUuid(row.case_id) &&
          validUuid(row.beneficiary_id) &&
          typeof row.beneficiary_name === "string" &&
          validUuid(row.service_id) &&
          typeof row.service_name === "string" &&
          typeof row.service_active === "boolean" &&
          typeof row.service_department_active === "boolean" &&
          typeof row.status === "string" &&
          Number.isSafeInteger(row.version) &&
          typeof row.arrived_at === "string",
      )
    )
      return authResponse(503, { ok: false }, response);
    const rows = data.slice(0, 50) as Row[];
    const items = rows.map((row) => ({
      id: row.id,
      caseId: row.case_id,
      beneficiaryId: row.beneficiary_id,
      beneficiaryName: row.beneficiary_name,
      serviceId: row.service_id,
      serviceName: row.service_name,
      serviceActive: row.service_active,
      serviceDepartmentActive: row.service_department_active,
      status: row.status,
      version: row.version,
      arrivedAt: row.arrived_at,
    }));
    return authResponse(
      200,
      {
        ok: true,
        canRead: true,
        canManage,
        items,
        nextCursor:
          data.length > 50
            ? {
                arrivedAt: String(rows[rows.length - 1].arrived_at),
                id: rows[rows.length - 1].id,
              }
            : null,
      },
      response,
    );
  } catch {
    return authResponse(503, { ok: false }, response);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  if (!jsonContentType(request)) return authResponse(400, { ok: false });
  const { unitId: rawUnitId } = await paramsFor(context);
  if (!validUuid(rawUnitId) || request.nextUrl.searchParams.size !== 0)
    return authResponse(400, { ok: false });
  const parsed = await parseJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  if (
    !exactObject(parsed.value, [
      "beneficiaryId",
      "departmentId",
      "serviceId",
    ]) ||
    !validUuid(parsed.value.beneficiaryId) ||
    !validUuid(parsed.value.departmentId) ||
    !validUuid(parsed.value.serviceId)
  )
    return authResponse(400, { ok: false });
  const unitId = rawUnitId.toLowerCase();
  const departmentId = parsed.value.departmentId.toLowerCase();
  const beneficiaryId = parsed.value.beneficiaryId.toLowerCase();
  const serviceId = parsed.value.serviceId.toLowerCase();
  const checked = await authorizeQueue(request, unitId, departmentId, "write");
  if ("denied" in checked) return checked.denied;
  const { client, response } = checked.access;
  try {
    const { data, error } = await client.rpc("sigs_queue_create", {
      p_unit_id: unitId,
      p_beneficiary_id: beneficiaryId,
      p_department_id: departmentId,
      p_service_id: serviceId,
    });
    if (error) return dbFailure(error, response);
    if (!validUuid(data)) return authResponse(503, { ok: false }, response);
    return authResponse(201, { ok: true, id: data.toLowerCase() }, response);
  } catch {
    return authResponse(503, { ok: false }, response);
  }
}
