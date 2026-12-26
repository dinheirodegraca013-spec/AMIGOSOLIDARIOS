import type { NextRequest } from "next/server";
import { receptionFormDefinitions } from "../../../../../lib/reception/form-definitions";
import { isWithinRequestTextLimit } from "../../../../../lib/requests/input";
import {
  authJson,
  authorizeRequests,
  authResponse,
  dbFailure,
  exactObject,
  jsonContentType,
  type RouteContext,
  validUuid,
} from "./shared";

export async function GET(request: NextRequest, context: RouteContext) {
  const { unitId: raw } = await context.params;
  const params = request.nextUrl.searchParams;
  const allowedKeys = new Set(["page", "pageSize", "beneficiaryId"]);
  if (
    !validUuid(raw) ||
    [...params.keys()].some((key) => !allowedKeys.has(key)) ||
    ["page", "pageSize", "beneficiaryId"].some(
      (key) => params.getAll(key).length > 1,
    )
  )
    return authResponse(400, { ok: false });
  const pageValue = params.get("page");
  const pageSizeValue = params.get("pageSize");
  const beneficiaryId = params.get("beneficiaryId");
  const page = pageValue === null ? 1 : Number(pageValue);
  const pageSize = pageSizeValue === null ? 25 : Number(pageSizeValue);
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 1000 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 50 ||
    (beneficiaryId !== null && !validUuid(beneficiaryId))
  )
    return authResponse(400, { ok: false });
  const checked = await authorizeRequests(request, raw.toLowerCase(), "read");
  if ("denied" in checked) return checked.denied;
  try {
    const { data, error } = await checked.client.rpc("sigs_requests_list", {
      p_unit_id: raw.toLowerCase(),
      p_beneficiary_id: beneficiaryId?.toLowerCase() ?? null,
      p_request_id: null,
      p_page: page,
      p_page_size: pageSize,
    });
    if (error) return dbFailure(error, checked.response);
    if (!Array.isArray(data))
      return authResponse(503, { ok: false }, checked.response);
    const requests = data.map((value) => {
      if (typeof value !== "object" || value === null || Array.isArray(value))
        return null;
      const row = value as Record<string, unknown>;
      if (
        !validUuid(row.id) ||
        typeof row.status !== "string" ||
        ![
          "open",
          "triage",
          "analysis",
          "awaiting_documentation",
          "awaiting_availability",
          "awaiting_third_parties",
          "in_progress",
          "partially_fulfilled",
          "resolved",
          "denied",
          "cancelled",
          "reopened",
        ].includes(row.status) ||
        typeof row.form_id !== "string" ||
        !/^F0[1-8]$/.test(row.form_id) ||
        row.form_version !== 1 ||
        typeof row.created_at !== "string" ||
        !Number.isFinite(Date.parse(row.created_at))
      )
        return null;
      return {
        id: row.id.toLowerCase(),
        status: row.status,
        formId: row.form_id,
        formVersion: 1,
        createdAt: row.created_at,
      };
    });
    if (requests.some((row) => row === null))
      return authResponse(503, { ok: false }, checked.response);
    return authResponse(
      200,
      { ok: true, page, pageSize, requests },
      checked.response,
    );
  } catch {
    return authResponse(503, { ok: false }, checked.response);
  }
}

type RequestInput = {
  beneficiaryId: string;
  formId: string;
  formVersion: number;
  referral: string | null;
  equipmentRequested?: string;
};

function parseRequestInput(value: unknown): RequestInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const row = value as Record<string, unknown>;
  const form = receptionFormDefinitions.find(
    (entry) => entry.id === row.formId,
  );
  if (!form) return null;
  const keys = ["beneficiaryId", "formId", "formVersion", "referral"];
  if (form.id === "F08") keys.push("equipmentRequested");
  if (
    !exactObject(value, keys) ||
    !validUuid(row.beneficiaryId) ||
    row.formVersion !== form.version ||
    !(
      row.referral === null ||
      (typeof row.referral === "string" &&
        row.referral.trim().length > 0 &&
        isWithinRequestTextLimit(row.referral) &&
        row.referral === row.referral.trim())
    ) ||
    (form.id === "F08" &&
      !(
        typeof row.equipmentRequested === "string" &&
        row.equipmentRequested.trim().length > 0 &&
        isWithinRequestTextLimit(row.equipmentRequested) &&
        row.equipmentRequested === row.equipmentRequested.trim()
      ))
  )
    return null;
  return {
    beneficiaryId: row.beneficiaryId.toLowerCase(),
    formId: form.id,
    formVersion: form.version,
    referral: row.referral,
    ...(form.id === "F08"
      ? { equipmentRequested: row.equipmentRequested as string }
      : {}),
  };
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
  const input = parseRequestInput(parsed.value);
  if (!input) return authResponse(400, { ok: false });

  const checked = await authorizeRequests(
    request,
    rawUnitId.toLowerCase(),
    "write",
  );
  if ("denied" in checked) return checked.denied;

  try {
    const { data, error } = await checked.client.rpc("sigs_request_create", {
      p_unit_id: rawUnitId.toLowerCase(),
      p_beneficiary_id: input.beneficiaryId,
      p_form_id: input.formId,
      p_form_version: input.formVersion,
      p_referral: input.referral,
      p_equipment_requested: input.equipmentRequested ?? null,
    });
    if (error) return dbFailure(error, checked.response);
    if (typeof data !== "string" || !validUuid(data))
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
