const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Require an explicit offset so an input is an instant, without assuming an
// institutional timezone or deriving an SLA from a calendar.
const RFC3339_INSTANT =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i;

export type FollowUpCandidateInput = {
  requestId: string;
  responsibleUserId?: string | null;
  dueAt?: string | null;
};

const KEYS = ["requestId", "responsibleUserId", "dueAt"] as const;

function optionalUuid(value: unknown): value is string | null | undefined {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && UUID.test(value))
  );
}

function optionalInstant(value: unknown): value is string | null | undefined {
  if (value === undefined || value === null) return true;
  if (typeof value !== "string" || value.trim() !== value) return false;
  if (!RFC3339_INSTANT.test(value) || !Number.isFinite(Date.parse(value)))
    return false;

  // Date.parse normalizes impossible civil dates in some runtimes; reject them
  // by checking that the date and clock components are in their valid ranges.
  const [date, time] = value.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute, second] = time.split(/[Z+-]/, 1)[0].split(":");
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return (
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth &&
    Number(hour) <= 23 &&
    Number(minute) <= 59 &&
    Number(second) <= 59
  );
}

/**
 * Structural validation for the local M10 follow-up candidate. It does not
 * calculate SLA/overdue state, persist data, or authorize access.
 */
export function parseFollowUpCandidateInput(
  value: unknown,
): FollowUpCandidateInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;

  const row = value as Record<string, unknown>;
  if (
    Object.keys(row).some((key) => !KEYS.includes(key as (typeof KEYS)[number]))
  )
    return null;
  if (!UUID.test(String(row.requestId ?? ""))) return null;
  if (!optionalUuid(row.responsibleUserId) || !optionalInstant(row.dueAt))
    return null;

  return {
    requestId: (row.requestId as string).toLowerCase(),
    ...(row.responsibleUserId !== undefined
      ? { responsibleUserId: row.responsibleUserId as string | null }
      : {}),
    ...(row.dueAt !== undefined ? { dueAt: row.dueAt as string | null } : {}),
  };
}
