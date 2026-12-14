import type { NextRequest } from "next/server";
import {
  getQueueTransition,
  isQueueAction,
  isQueueStatus,
} from "../../../../../../lib/queue/state-machine";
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
    const { data: queueCase, error: caseError } = await client
      .from("queue_cases")
      .select("id,beneficiary_id,created_at")
      .eq("id", caseId)
      .eq("unit_id", unitId)
      .eq("department_id", departmentId)
      .maybeSingle();
    if (caseError) return authResponse(503, { ok: false }, response);
    if (!queueCase) return authResponse(404, { ok: false }, response);
    if (
      !isRow(queueCase) ||
      !validUuid(queueCase.beneficiary_id) ||
      typeof queueCase.created_at !== "string"
    )
      return authResponse(503, { ok: false }, response);
    const [beneficiaryResult, passageResult] = await Promise.all([
      client
        .from("beneficiaries")
        .select("id,full_name")
        .eq("id", queueCase.beneficiary_id)
        .eq("origin_unit_id", unitId)
        .maybeSingle(),
      client
        .from("queue_passages")
        .select("id,service_id,status,version,arrived_at,predecessor_id")
        .eq("case_id", caseId)
        .eq("unit_id", unitId)
        .eq("department_id", departmentId)
        .order("arrived_at", { ascending: true })
        .order("id", { ascending: true }),
    ]);
    if (
      beneficiaryResult.error ||
      passageResult.error ||
      !beneficiaryResult.data ||
      !Array.isArray(passageResult.data) ||
      !isRow(beneficiaryResult.data) ||
      typeof beneficiaryResult.data.full_name !== "string"
    )
      return authResponse(503, { ok: false }, response);
    if (!passageResult.data.every(isRow))
      return authResponse(503, { ok: false }, response);
    const passages = passageResult.data;
    if (
      passages.some(
        (p) =>
          !validUuid(p.id) ||
          !validUuid(p.service_id) ||
          !isQueueStatus(p.status) ||
          !Number.isSafeInteger(p.version) ||
          typeof p.arrived_at !== "string" ||
          (p.predecessor_id !== null && !validUuid(p.predecessor_id)),
      )
    )
      return authResponse(503, { ok: false }, response);
    const serviceIds = [
      ...new Set(passages.map((p) => p.service_id as string)),
    ];
    const eventResult = passages.length
      ? await client
          .from("queue_passage_events")
          .select("id,passage_id,event_type,destination_service_id,occurred_at")
          .in(
            "passage_id",
            passages.map((p) => p.id),
          )
          .order("occurred_at", { ascending: true })
          .order("id", { ascending: true })
      : { data: [], error: null };
    const serviceResult = serviceIds.length
      ? await client
          .from("services")
          .select("id,name")
          .eq("unit_id", unitId)
          .in("id", serviceIds)
      : { data: [], error: null };
    if (
      eventResult.error ||
      serviceResult.error ||
      !Array.isArray(eventResult.data) ||
      !Array.isArray(serviceResult.data) ||
      !eventResult.data.every(isRow) ||
      !serviceResult.data.every(isRow)
    )
      return authResponse(503, { ok: false }, response);
    const services = new Map<string, string>();
    for (const service of serviceResult.data) {
      if (!validUuid(service.id) || typeof service.name !== "string")
        return authResponse(503, { ok: false }, response);
      services.set(service.id, service.name);
    }
    const normalizedEvents = eventResult.data.map((event) => {
      if (
        !Number.isSafeInteger(event.id) ||
        !validUuid(event.passage_id) ||
        typeof event.event_type !== "string" ||
        (event.destination_service_id !== null &&
          !validUuid(event.destination_service_id)) ||
        typeof event.occurred_at !== "string"
      )
        return null;
      return {
        id: event.id,
        passageId: event.passage_id,
        type: event.event_type,
        destinationServiceId: event.destination_service_id,
        occurredAt: event.occurred_at,
      };
    });
    if (normalizedEvents.some((event) => event === null))
      return authResponse(503, { ok: false }, response);
    const items = passages.map((passage) => ({
      id: passage.id,
      serviceId: passage.service_id,
      serviceName: services.get(passage.service_id as string) ?? "",
      status: passage.status,
      version: passage.version,
      arrivedAt: passage.arrived_at,
      predecessorId: passage.predecessor_id,
      events: normalizedEvents.filter(
        (event) => event?.passageId === passage.id,
      ),
    }));
    if (items.some((item) => !item.serviceName))
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      {
        ok: true,
        canManage,
        case: {
          id: caseId,
          beneficiaryId: queueCase.beneficiary_id,
          beneficiaryName: beneficiaryResult.data.full_name,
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
    const { data: queueCase, error: caseError } = await client
      .from("queue_cases")
      .select("id")
      .eq("id", caseId)
      .eq("unit_id", unitId)
      .eq("department_id", departmentId)
      .maybeSingle();
    if (caseError) return authResponse(503, { ok: false }, response);
    if (!queueCase) return authResponse(404, { ok: false }, response);
    const { data: passage, error: passageError } = await client
      .from("queue_passages")
      .select("id,status,version,service_id")
      .eq("case_id", caseId)
      .eq("unit_id", unitId)
      .eq("department_id", departmentId)
      .order("arrived_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (passageError) return authResponse(503, { ok: false }, response);
    if (!passage) return authResponse(404, { ok: false }, response);
    if (
      !isRow(passage) ||
      !validUuid(passage.id) ||
      !isQueueStatus(passage.status) ||
      !Number.isSafeInteger(passage.version) ||
      !validUuid(passage.service_id)
    )
      return authResponse(503, { ok: false }, response);
    if (passage.version !== parsed.value.version)
      return authResponse(
        409,
        { ok: false, conflict: true, currentVersion: passage.version },
        response,
      );
    if (!getQueueTransition(passage.status, action))
      return authResponse(
        422,
        { ok: false, code: "invalid_transition" },
        response,
      );
    const destinationServiceId = hasDestination
      ? (parsed.value.destinationServiceId as string).toLowerCase()
      : null;
    if (destinationServiceId) {
      if (destinationServiceId === passage.service_id)
        return authResponse(
          422,
          { ok: false, code: "invalid_destination" },
          response,
        );
      const [service, association] = await Promise.all([
        client
          .from("services")
          .select("id")
          .eq("id", destinationServiceId)
          .eq("unit_id", unitId)
          .eq("status", "active")
          .maybeSingle(),
        client
          .from("service_departments")
          .select("id")
          .eq("unit_id", unitId)
          .eq("service_id", destinationServiceId)
          .eq("department_id", departmentId)
          .is("ended_at", null)
          .maybeSingle(),
      ]);
      if (service.error || association.error)
        return authResponse(503, { ok: false }, response);
      if (!service.data || !association.data)
        return authResponse(404, { ok: false }, response);
    }
    const dbAction = action === "start_service" ? "start" : action;
    const { data, error } = await client.rpc("sigs_queue_transition", {
      p_passage_id: passage.id,
      p_expected_version: parsed.value.version,
      p_action: dbAction,
      p_destination_service_id: destinationServiceId,
    });
    if (error) return dbFailure(error, response);
    if (!validUuid(data)) return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      {
        ok: true,
        passageId: passage.id,
        nextPassageId: data.toLowerCase(),
        version:
          action === "transfer" ? 1 : (parsed.value.version as number) + 1,
      },
      response,
    );
  } catch {
    return authResponse(503, { ok: false }, response);
  }
}
