/**
 * Candidate-only M09 request envelope. It is intentionally not wired to an
 * API or database until the institutional M09 gate is approved.
 */
const allowedKeys = new Set([
  "beneficiaryId",
  "serviceId",
  "unitId",
  "requestId",
  "visitId",
  "appointmentId",
  "modality",
  "professionalId",
  "startedAt",
  "endedAt",
  "status",
  "outcome",
  "requiresReturn",
  "pendingItems",
  "idempotencyKey",
]);

const requiredKeys = ["beneficiaryId", "serviceId", "unitId"] as const;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type AdministrativeAttendanceCreateCandidate = {
  beneficiaryId: string;
  serviceId: string;
  unitId: string;
  requestId?: string;
  visitId?: string;
  appointmentId?: string;
  modality?: string;
  professionalId?: string;
  startedAt?: string;
  endedAt?: string;
  status?: string;
  outcome?: string;
  requiresReturn?: boolean;
  pendingItems?: string[];
  idempotencyKey?: string;
};

export function parseAdministrativeAttendanceCreateCandidate(
  input: unknown,
): AdministrativeAttendanceCreateCandidate | null {
  if (typeof input !== "object" || input === null || Array.isArray(input))
    return null;

  const record = input as Record<string, unknown>;
  if (Object.keys(record).some((key) => !allowedKeys.has(key))) return null;
  if (
    requiredKeys.some(
      (key) =>
        typeof record[key] !== "string" ||
        !uuidPattern.test((record[key] as string).trim()),
    )
  )
    return null;

  for (const key of [
    "requestId",
    "visitId",
    "appointmentId",
    "professionalId",
  ] as const) {
    if (
      record[key] !== undefined &&
      (typeof record[key] !== "string" ||
        !uuidPattern.test((record[key] as string).trim()))
    )
      return null;
  }

  for (const key of [
    "modality",
    "startedAt",
    "endedAt",
    "status",
    "outcome",
  ] as const) {
    if (
      record[key] !== undefined &&
      (typeof record[key] !== "string" || record[key].trim().length === 0)
    )
      return null;
  }

  if (
    record.requiresReturn !== undefined &&
    typeof record.requiresReturn !== "boolean"
  )
    return null;

  if (
    record.pendingItems !== undefined &&
    (!Array.isArray(record.pendingItems) ||
      record.pendingItems.some(
        (item) => typeof item !== "string" || item.trim().length === 0,
      ))
  )
    return null;

  if (
    record.idempotencyKey !== undefined &&
    (typeof record.idempotencyKey !== "string" ||
      record.idempotencyKey.trim().length === 0 ||
      record.idempotencyKey.length > 128)
  )
    return null;

  return record as AdministrativeAttendanceCreateCandidate;
}
