import type { NextRequest } from "next/server";
import { isQueueAction } from "../../../../../../lib/queue/state-machine";
import {
  authorizeQueue,
  authResponse,
  dbFailure,
  exactObject,
  jsonContentType,
  parseJson,
  type RouteContext,
  validUuid,
} from "../shared";

type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);
function departmentFrom(request: NextRequest): string | null {
  const values = request.nextUrl.searchParams.getAll("departmentId");
  return request.nextUrl.searchParams.size === 1 &&
    values.length === 1 &&
    validUuid(values[0])
    ? values[0].toLowerCase()
    : null;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { unitId: rawUnitId, caseId: rawCaseId } = await context.params;
  const departmentId = departmentFrom(request);
  if (!validUuid(rawUnitId) || !validUuid(rawCaseId) || !departmentId)
    return authResponse(400, { ok: false });
  const unitId = rawUnitId.toLowerCase();
  const caseId = rawCaseId.toLowerCase();
  const checked = await authorizeQueue(request, unitId, departmentId, "read");
  if ("denied" in checked) return checked.denied;
  const { client, response, canManage } = checked.access;
  try {
    const { data, error } = await client.rpc("sigs_queue_case_detail", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_case_id: caseId,
    });
    if (
      error ||
      !isRow(data) ||
      !isRow(data.case) ||
      !Array.isArray(data.passages)
    )
      return authResponse(
        error?.code === "P0002" ? 404 : 503,
        { ok: false },
        response,
      );
    const queueCase = data.case;
    if (
      !validUuid(queueCase.id) ||
      !validUuid(queueCase.beneficiary_id) ||
      typeof queueCase.beneficiary_name !== "string" ||
      typeof queueCase.created_at !== "string" ||
      !data.passages.every((passage: unknown) => {
        if (!isRow(passage) || !Array.isArray(passage.events)) return false;
        return (
          validUuid(passage.id) &&
          validUuid(passage.service_id) &&
          typeof passage.service_name === "string" &&
          typeof passage.service_active === "boolean" &&
          typeof passage.service_department_active === "boolean" &&
          typeof passage.status === "string" &&
          Number.isSafeInteger(passage.version) &&
          typeof passage.arrived_at === "string" &&
          (passage.predecessor_id === null ||
            validUuid(passage.predecessor_id)) &&
          passage.events.every(
            (event: unknown) =>
              isRow(event) &&
              Number.isSafeInteger(event.id) &&
              validUuid(event.passage_id) &&
              typeof event.event_type === "string" &&
              (event.destination_service_id === null ||
                validUuid(event.destination_service_id)) &&
              typeof event.occurred_at === "string",
          )
        );
      })
    )
      return authResponse(503, { ok: false }, response);
    const items = data.passages.map((passage: Row) => ({
      id: passage.id,
      serviceId: passage.service_id,
      serviceName: passage.service_name,
      serviceActive: passage.service_active,
      serviceDepartmentActive: passage.service_department_active,
      status: passage.status,
      version: passage.version,
      arrivedAt: passage.arrived_at,
      predecessorId: passage.predecessor_id,
      events: (passage.events as Row[]).map((event) => ({
        id: event.id,
        passageId: event.passage_id,
        type: event.event_type,
        destinationServiceId: event.destination_service_id,
        occurredAt: event.occurred_at,
      })),
    }));
    return authResponse(
      200,
      {
        ok: true,
        canManage,
        case: {
          id: queueCase.id,
          beneficiaryId: queueCase.beneficiary_id,
          beneficiaryName: queueCase.beneficiary_name,
          createdAt: queueCase.created_at,
        },
        passages: items,
      },
      response,
    );
  } catch {
    return authResponse(503, { ok: false }, response);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!jsonContentType(request)) return authResponse(400, { ok: false });
  if (request.nextUrl.searchParams.size !== 0)
    return authResponse(400, { ok: false });
  const { unitId: rawUnitId, caseId: rawCaseId } = await context.params;
  if (!validUuid(rawUnitId) || !validUuid(rawCaseId))
    return authResponse(400, { ok: false });
  const parsed = await parseJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const hasDestination =
    typeof parsed.value === "object" &&
    parsed.value !== null &&
    !Array.isArray(parsed.value) &&
    Object.hasOwn(parsed.value, "destinationServiceId");
  if (
    !exactObject(
      parsed.value,
      hasDestination
        ? ["departmentId", "action", "version", "destinationServiceId"]
        : ["departmentId", "action", "version"],
    ) ||
    !validUuid(parsed.value.departmentId) ||
    !isQueueAction(parsed.value.action) ||
    !Number.isSafeInteger(parsed.value.version) ||
    (parsed.value.version as number) <= 0 ||
    (hasDestination && !validUuid(parsed.value.destinationServiceId))
  )
    return authResponse(400, { ok: false });
  const unitId = rawUnitId.toLowerCase();
  const caseId = rawCaseId.toLowerCase();
  const departmentId = parsed.value.departmentId.toLowerCase();
  const action = parsed.value.action;
  if ((action === "transfer") !== hasDestination)
    return authResponse(400, { ok: false });
  const checked = await authorizeQueue(request, unitId, departmentId, "write");
  if ("denied" in checked) return checked.denied;
  const { client, response } = checked.access;
  try {
    const destinationServiceId = hasDestination
      ? (parsed.value.destinationServiceId as string).toLowerCase()
      : null;
    const dbAction = action === "start_service" ? "start" : action;
    const { data, error } = await client.rpc("sigs_queue_transition_case", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_case_id: caseId,
      p_expected_version: parsed.value.version,
      p_action: dbAction,
      p_destination_service_id: destinationServiceId,
    });
    if (error) return dbFailure(error, response);
    if (
      !isRow(data) ||
      !validUuid(data.passage_id) ||
      !validUuid(data.next_passage_id) ||
      !Number.isSafeInteger(data.version)
    )
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      {
        ok: true,
        passageId: data.passage_id,
        nextPassageId: data.next_passage_id,
        version: data.version,
      },
      response,
    );
  } catch {
    return authResponse(503, { ok: false }, response);
  }
}
