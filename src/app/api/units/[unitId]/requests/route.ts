import type { NextRequest } from "next/server";
import { receptionFormDefinitions } from "../../../../../lib/reception/form-definitions";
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
  if (!validUuid(raw) || request.nextUrl.searchParams.size !== 0)
    return authResponse(400, { ok: false });
  const checked = await authorizeRequests(request, raw.toLowerCase(), "read");
  if ("denied" in checked) return checked.denied;
  // No database read path is enabled in this candidate; API permissions,
  // policies and grants remain intentionally absent pending homologation.
  return authResponse(403, { ok: false }, checked.response);
}

type RequestInput = {
  beneficiaryId: string;
  formId: string;
  formVersion: number;
  referral: string | null;
  equipmentRequested?: string;
  formData: Record<string, string>;
};

const formDataFields: Record<string, readonly string[]> = {
  F01: ["address", "neighborhood", "birthDate", "phone"],
  F02: ["address", "neighborhood", "birthDate", "phone", "postalCode"],
  F03: ["address", "neighborhood", "birthDate", "phone"],
  F04: [
    "address",
    "neighborhood",
    "birthDate",
    "phone",
    "postalCode",
    "professional",
  ],
  F05: [
    "address",
    "neighborhood",
    "birthDate",
    "phone",
    "postalCode",
    "professional",
  ],
  F06: [
    "address",
    "neighborhood",
    "birthDate",
    "phone",
    "postalCode",
    "professional",
  ],
  F07: [
    "address",
    "neighborhood",
    "birthDate",
    "phone",
    "postalCode",
    "professional",
  ],
  F08: [],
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
  keys.push("formData");
  const allowedFields = formDataFields[form.id];
  const formData = row.formData;
  if (
    !exactObject(value, keys) ||
    !validUuid(row.beneficiaryId) ||
    row.formVersion !== form.version ||
    !(
      row.referral === null ||
      (typeof row.referral === "string" &&
        row.referral.trim().length > 0 &&
        row.referral === row.referral.trim())
    ) ||
    (form.id === "F08" &&
      !(
        typeof row.equipmentRequested === "string" &&
        row.equipmentRequested.trim().length > 0 &&
        row.equipmentRequested === row.equipmentRequested.trim()
      )) ||
    typeof formData !== "object" ||
    formData === null ||
    Array.isArray(formData) ||
    Object.keys(formData).some((key) => !allowedFields.includes(key)) ||
    Object.values(formData).some(
      (field) =>
        typeof field !== "string" ||
        field !== field.trim() ||
        field.length < 1 ||
        field.length > 500,
    )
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
    formData: formData as Record<string, string>,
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

  const unitId = rawUnitId.toLowerCase();
  const checked = await authorizeRequests(request, unitId, "write");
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
        .eq("id", input.beneficiaryId)
        .eq("origin_unit_id", unitId)
        .maybeSingle(),
    ]);
    if (unit.error || beneficiary.error)
      return authResponse(503, { ok: false }, checked.response);
    if (
      unit.data?.id !== unitId ||
      beneficiary.data?.id !== input.beneficiaryId
    )
      return authResponse(404, { ok: false }, checked.response);
    const { data, error } = await checked.client.rpc("sigs_request_create", {
      p_unit_id: unitId,
      p_beneficiary_id: input.beneficiaryId,
      p_form_id: input.formId,
      p_form_version: input.formVersion,
      p_referral: input.referral,
      p_equipment_requested: input.equipmentRequested ?? null,
      p_form_data: input.formData,
    });
    if (error) return dbFailure(error, checked.response);
    if (!validUuid(data))
      return authResponse(503, { ok: false }, checked.response);
    return authResponse(
      201,
      { ok: true, requestId: data.toLowerCase() },
      checked.response,
    );
  } catch {
    return authResponse(503, { ok: false }, checked.response);
  }
}

