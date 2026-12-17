import type { NextRequest } from "next/server";
import {
  authJson,
  authorizeReception,
  authResponse,
  dbFailure,
  jsonContentType,
  type RouteContext,
  validUuid,
} from "./shared";

type Row = Record<string, unknown>;
const visitPageSize = 50;
const visitFetchSize = visitPageSize + 1;
const maximumVisitPage = 10_000;

function isRow(value: unknown): value is Row {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(request: NextRequest, context: RouteContext) {
  const rawUnitId = (await context.params).unitId;
  const params = request.nextUrl.searchParams;
  const viewValues = params.getAll("view");
  const pageValues = params.getAll("page");
  const requestedView = viewValues[0] ?? null;
  const pageValue = pageValues[0];
  const page = pageValue === undefined ? 1 : Number(pageValue);
  if (
    !validUuid(rawUnitId) ||
    [...params.keys()].some((key) => key !== "view" && key !== "page") ||
    viewValues.length > 1 ||
    pageValues.length > 1 ||
    (requestedView !== null && requestedView !== "history") ||
    (pageValue !== undefined && !/^[1-9]\d*$/.test(pageValue)) ||
    !Number.isSafeInteger(page) ||
    page > maximumVisitPage
  )
    return authResponse(400, { ok: false });
  const unitId = rawUnitId.toLowerCase();
  const checked = await authorizeReception(request, unitId, "read");
  if ("denied" in checked) return checked.denied;
  try {
    let visitsQuery = checked.client
      .from("reception_visits")
      .select("id,beneficiary_id,checked_in_at,checked_out_at,version")
      .eq("unit_id", unitId);
    visitsQuery =
      requestedView === "history"
        ? visitsQuery.not("checked_out_at", "is", null)
        : visitsQuery.is("checked_out_at", null);
    const { data, error } = await visitsQuery
      .order("checked_in_at", { ascending: requestedView !== "history" })
      .order("id", { ascending: requestedView !== "history" })
      .range(
        (page - 1) * visitPageSize,
        (page - 1) * visitPageSize + visitPageSize,
      );
    if (
      error ||
      !Array.isArray(data) ||
      data.length > visitFetchSize ||
      !data.every(isRow)
    )
      return authResponse(503, { ok: false }, checked.response);
    const hasMore = data.length > visitPageSize;
    const visits = data.slice(0, visitPageSize).map((row) => ({
      id: row.id,
      beneficiaryId: row.beneficiary_id,
      checkedInAt: row.checked_in_at,
      checkedOutAt: row.checked_out_at,
      version: row.version,
    }));
    if (
      visits.some(
        (visit) =>
          !validUuid(visit.id) ||
          !validUuid(visit.beneficiaryId) ||
          typeof visit.checkedInAt !== "string" ||
          (visit.checkedOutAt !== null &&
            typeof visit.checkedOutAt !== "string") ||
          !Number.isSafeInteger(visit.version),
      )
    )
      return authResponse(503, { ok: false }, checked.response);
    const beneficiaryIds = [
      ...new Set(visits.map((visit) => visit.beneficiaryId)),
    ];
    const namesResult = beneficiaryIds.length
      ? await checked.client
          .from("beneficiaries")
          .select("id,full_name,social_name")
          .eq("origin_unit_id", unitId)
          .in("id", beneficiaryIds)
      : { data: [], error: null };
    if (
      namesResult.error ||
      !Array.isArray(namesResult.data) ||
      !namesResult.data.every(
        (row: unknown) =>
          isRow(row) &&
          validUuid(row.id) &&
          typeof row.full_name === "string" &&
          (row.social_name === null || typeof row.social_name === "string"),
      )
    )
      return authResponse(503, { ok: false }, checked.response);
    const names = new Map(
      namesResult.data.map((row: Row) => [
        row.id as string,
        (row.social_name as string | null) || (row.full_name as string),
      ]),
    );
    const namedVisits = visits.map((visit) => ({
      ...visit,
      beneficiaryName: names.get(visit.beneficiaryId),
    }));
    if (namedVisits.some((visit) => !visit.beneficiaryName))
      return authResponse(503, { ok: false }, checked.response);
    return authResponse(
      200,
      {
        ok: true,
        visits: namedVisits,
        nextPage: hasMore && page < maximumVisitPage ? page + 1 : null,
      },
      checked.response,
    );
  } catch {
    return authResponse(503, { ok: false }, checked.response);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const rawUnitId = (await context.params).unitId;
  if (
    !validUuid(rawUnitId) ||
    request.nextUrl.searchParams.size !== 0 ||
    !jsonContentType(request)
  )
    return authResponse(400, { ok: false });
  const parsed = await authJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  if (
    !isRow(parsed.value) ||
    Object.keys(parsed.value).length !== 1 ||
    !Object.hasOwn(parsed.value, "beneficiaryId") ||
    !validUuid(parsed.value.beneficiaryId)
  )
    return authResponse(400, { ok: false });
  const unitId = rawUnitId.toLowerCase();
  const beneficiaryId = parsed.value.beneficiaryId.toLowerCase();
  const checked = await authorizeReception(request, unitId, "write");
  if ("denied" in checked) return checked.denied;
  try {
    const [unit, beneficiary] = await Promise.all([
      checked.client
        .from("units")
        .select("id")
        .eq("id", unitId)
        .eq("status", "active")
        .maybeSingle(),
      checked.client
        .from("beneficiaries")
        .select("id")
        .eq("id", beneficiaryId)
        .eq("origin_unit_id", unitId)
        .maybeSingle(),
    ]);
    if (unit.error || beneficiary.error)
      return authResponse(503, { ok: false }, checked.response);
    if (!unit.data || !beneficiary.data)
      return authResponse(404, { ok: false }, checked.response);
    const { data, error } = await checked.client.rpc(
      "sigs_reception_visit_create",
      { p_unit_id: unitId, p_beneficiary_id: beneficiaryId },
    );
    if (error) return dbFailure(error, checked.response);
    if (!validUuid(data))
      return authResponse(503, { ok: false }, checked.response);
    return authResponse(
      201,
      { ok: true, id: data.toLowerCase() },
      checked.response,
    );
  } catch {
    return authResponse(503, { ok: false }, checked.response);
  }
}
