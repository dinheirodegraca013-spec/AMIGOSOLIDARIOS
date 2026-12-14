import type { NextRequest } from "next/server";
import {
  authorizeQueue,
  authResponse,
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
function departmentFrom(request: NextRequest): string | null {
  const values = request.nextUrl.searchParams.getAll("departmentId");
  return request.nextUrl.searchParams.size === 1 &&
    values.length === 1 &&
    validUuid(values[0])
    ? values[0].toLowerCase()
    : null;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const unitId = (await paramsFor(context)).unitId;
  const departmentId = departmentFrom(request);
  if (!validUuid(unitId) || !departmentId)
    return authResponse(400, { ok: false });
  const unit = unitId.toLowerCase();
  const checked = await authorizeQueue(request, unit, departmentId, "read");
  if ("denied" in checked) return checked.denied;
  const { client, response, canManage } = checked.access;
  try {
    const { data, error } = await client
      .from("queue_passages")
      .select(
        "id,case_id,service_id,status,version,arrived_at,queue_cases!inner(beneficiary_id)",
      )
      .eq("unit_id", unit)
      .eq("department_id", departmentId)
      .in("status", ["waiting", "called", "in_service"])
      .order("arrived_at", { ascending: true })
      .order("id", { ascending: true })
      .limit(100);
    if (error || !Array.isArray(data) || !data.every(isRow))
      return authResponse(503, { ok: false }, response);
    const passages = data;
    const beneficiaryIds: string[] = [];
    const serviceIds: string[] = [];
    for (const row of passages) {
      const joinedCase = Array.isArray(row.queue_cases)
        ? row.queue_cases[0]
        : row.queue_cases;
      if (
        !validUuid(row.id) ||
        !validUuid(row.case_id) ||
        !validUuid(row.service_id) ||
        !validUuid(
          joinedCase && isRow(joinedCase) ? joinedCase.beneficiary_id : null,
        ) ||
        typeof row.status !== "string" ||
        !Number.isSafeInteger(row.version) ||
        typeof row.arrived_at !== "string"
      )
        return authResponse(503, { ok: false }, response);
      beneficiaryIds.push((joinedCase as Row).beneficiary_id as string);
      serviceIds.push(row.service_id);
    }
    const uniqueBeneficiaryIds = [...new Set(beneficiaryIds)];
    const uniqueServiceIds = [...new Set(serviceIds)];
    const [beneficiariesResult, servicesResult, associationsResult] =
      await Promise.all([
        uniqueBeneficiaryIds.length
          ? client
              .from("beneficiaries")
              .select("id,full_name")
              .eq("origin_unit_id", unit)
              .in("id", uniqueBeneficiaryIds)
          : Promise.resolve({ data: [], error: null }),
        uniqueServiceIds.length
          ? client
              .from("services")
              .select("id,name,status")
              .eq("unit_id", unit)
              .in("id", uniqueServiceIds)
          : Promise.resolve({ data: [], error: null }),
        uniqueServiceIds.length
          ? client
              .from("service_departments")
              .select("service_id")
              .eq("unit_id", unit)
              .eq("department_id", departmentId)
              .in("service_id", uniqueServiceIds)
              .is("ended_at", null)
          : Promise.resolve({ data: [], error: null }),
      ]);
    if (
      beneficiariesResult.error ||
      servicesResult.error ||
      associationsResult.error ||
      !Array.isArray(beneficiariesResult.data) ||
      !Array.isArray(servicesResult.data) ||
      !Array.isArray(associationsResult.data) ||
      !servicesResult.data.every(
        (row: unknown) =>
          isRow(row) &&
          validUuid(row.id) &&
          typeof row.name === "string" &&
          (row.status === "active" || row.status === "inactive"),
      ) ||
      !associationsResult.data.every(
        (row: unknown) => isRow(row) && validUuid(row.service_id),
      )
    )
      return authResponse(503, { ok: false }, response);
    const names = new Map<string, string>();
    const serviceDetails = new Map<string, { name: string; active: boolean }>();
    for (const beneficiary of beneficiariesResult.data) {
      if (
        !isRow(beneficiary) ||
        !validUuid(beneficiary.id) ||
        typeof beneficiary.full_name !== "string"
      )
        return authResponse(503, { ok: false }, response);
      names.set(beneficiary.id, beneficiary.full_name);
    }
    for (const service of servicesResult.data) {
      if (
        !isRow(service) ||
        !validUuid(service.id) ||
        typeof service.name !== "string" ||
        (service.status !== "active" && service.status !== "inactive")
      )
        return authResponse(503, { ok: false }, response);
      serviceDetails.set(service.id, {
        name: service.name,
        active: service.status === "active",
      });
    }
    const activeAssociationIds = new Set(
      associationsResult.data.map((row: Row) => row.service_id as string),
    );
    const items = passages.map((row) => {
      const joinedCase = Array.isArray(row.queue_cases)
        ? (row.queue_cases[0] as Row)
        : (row.queue_cases as Row);
      const beneficiaryId = joinedCase.beneficiary_id as string;
      const service = serviceDetails.get(row.service_id as string);
      return {
        id: row.id,
        caseId: row.case_id,
        beneficiaryId,
        beneficiaryName: names.get(beneficiaryId) ?? "",
        serviceId: row.service_id,
        serviceName: service?.name ?? "",
        serviceActive: service?.active ?? false,
        serviceDepartmentActive: activeAssociationIds.has(
          row.service_id as string,
        ),
        status: row.status,
        version: row.version,
        arrivedAt: row.arrived_at,
      };
    });
    if (items.some((item) => !item.beneficiaryName || !item.serviceName))
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      { ok: true, canRead: true, canManage, items },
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
    const [beneficiary, service, association] = await Promise.all([
      client
        .from("beneficiaries")
        .select("id")
        .eq("id", beneficiaryId)
        .eq("origin_unit_id", unitId)
        .maybeSingle(),
      client
        .from("services")
        .select("id")
        .eq("id", serviceId)
        .eq("unit_id", unitId)
        .eq("status", "active")
        .maybeSingle(),
      client
        .from("service_departments")
        .select("id")
        .eq("unit_id", unitId)
        .eq("service_id", serviceId)
        .eq("department_id", departmentId)
        .is("ended_at", null)
        .maybeSingle(),
    ]);
    if (beneficiary.error || service.error || association.error)
      return authResponse(503, { ok: false }, response);
    if (!beneficiary.data || !service.data || !association.data)
      return authResponse(404, { ok: false }, response);
    const { data, error } = await client.rpc("sigs_queue_create", {
      p_unit_id: unitId,
      p_beneficiary_id: beneficiaryId,
      p_department_id: departmentId,
      p_service_id: serviceId,
    });
    if (error)
      return authResponse(
        error.code === "42501" ? 403 : error.code === "23514" ? 422 : 503,
        { ok: false },
        response,
      );
    if (!validUuid(data)) return authResponse(503, { ok: false }, response);
    return authResponse(201, { ok: true, id: data.toLowerCase() }, response);
  } catch {
    return authResponse(503, { ok: false }, response);
  }
}
