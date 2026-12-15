import type { NextRequest } from "next/server";
import { receptionFormDefinitions } from "../../../../../lib/reception/form-definitions";
import {
  authJson,
  authorizeRequests,
  authResponse,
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
        row.referral === row.referral.trim())
    ) ||
    (form.id === "F08" &&
      !(
        typeof row.equipmentRequested === "string" &&
        row.equipmentRequested.trim().length > 0 &&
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
  if (!parseRequestInput(parsed.value)) return authResponse(400, { ok: false });

  // D00 collection/access rules and institutional M07 contracts remain open.
  // Keep schema validation live, but do not authorize writes or mint codes.
  return authResponse(403, { ok: false });
}
