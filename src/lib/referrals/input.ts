const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type ReferralCandidateInput = {
  beneficiaryId: string;
  requestId?: string | null;
  originDepartmentId?: string | null;
  destinationDepartmentId?: string | null;
  externalDestination?: string | null;
  responsibleUserId?: string | null;
  reason?: string | null;
  dueAt?: string | null;
};

const KEYS = [
  "beneficiaryId",
  "requestId",
  "originDepartmentId",
  "destinationDepartmentId",
  "externalDestination",
  "responsibleUserId",
  "reason",
  "dueAt",
] as const;

function optionalUuid(value: unknown): value is string | null | undefined {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && UUID.test(value))
  );
}

function optionalText(value: unknown): value is string | null | undefined {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.length > 0 && value.trim() === value)
  );
}

function optionalTimestamp(value: unknown): value is string | null | undefined {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" &&
      value.trim() === value &&
      Number.isFinite(Date.parse(value)))
  );
}

/**
 * Structural validation for the local M08 candidate only. This does not
 * establish institutional policy or authorize storage/API access.
 */
export function parseReferralCandidateInput(
  value: unknown,
): ReferralCandidateInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const row = value as Record<string, unknown>;
  if (
    Object.keys(row).some((key) => !KEYS.includes(key as (typeof KEYS)[number]))
  )
    return null;
  if (!UUID.test(String(row.beneficiaryId ?? ""))) return null;
  if (
    !optionalUuid(row.requestId) ||
    !optionalUuid(row.originDepartmentId) ||
    !optionalUuid(row.destinationDepartmentId) ||
    !optionalUuid(row.responsibleUserId) ||
    !optionalText(row.externalDestination) ||
    !optionalText(row.reason) ||
    !optionalTimestamp(row.dueAt)
  )
    return null;

  return {
    beneficiaryId: (row.beneficiaryId as string).toLowerCase(),
    ...(row.requestId !== undefined
      ? { requestId: row.requestId as string | null }
      : {}),
    ...(row.originDepartmentId !== undefined
      ? { originDepartmentId: row.originDepartmentId as string | null }
      : {}),
    ...(row.destinationDepartmentId !== undefined
      ? {
          destinationDepartmentId: row.destinationDepartmentId as string | null,
        }
      : {}),
    ...(row.externalDestination !== undefined
      ? { externalDestination: row.externalDestination as string | null }
      : {}),
    ...(row.responsibleUserId !== undefined
      ? { responsibleUserId: row.responsibleUserId as string | null }
      : {}),
    ...(row.reason !== undefined
      ? { reason: row.reason as string | null }
      : {}),
    ...(row.dueAt !== undefined ? { dueAt: row.dueAt as string | null } : {}),
  };
}
