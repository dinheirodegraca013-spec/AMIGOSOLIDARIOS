/**
 * Candidate-only M17 assignment envelope. It is not connected to an API or
 * database; institutional decisions D00-10/D00-19 must approve the workflow
 * before any assignment can be persisted or used for authorization.
 * Only opaque references are accepted, so this contract cannot carry passenger
 * or beneficiary personal data.
 */
export type DriverTripAssignmentCandidate = {
  activityId: string;
  driverId: string;
  unitId: string;
  vehicleId: string;
};

const allowedKeys = new Set(["activityId", "driverId", "unitId", "vehicleId"]);

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function parseDriverTripAssignmentCandidate(
  input: unknown,
): DriverTripAssignmentCandidate | null {
  if (typeof input !== "object" || input === null || Array.isArray(input))
    return null;

  const record = input as Record<string, unknown>;
  if (
    Object.keys(record).length !== allowedKeys.size ||
    Object.keys(record).some((key) => !allowedKeys.has(key))
  )
    return null;

  const values: Record<string, string> = {};
  for (const key of allowedKeys) {
    const value = record[key];
    if (typeof value !== "string" || !uuidPattern.test(value.trim()))
      return null;
    values[key] = value.trim();
  }

  return values as DriverTripAssignmentCandidate;
}
