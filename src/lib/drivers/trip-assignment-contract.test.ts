import { describe, expect, it } from "vitest";
import { parseDriverTripAssignmentCandidate } from "./trip-assignment-contract";

const assignment = {
  activityId: "11111111-1111-4111-8111-111111111111",
  driverId: "22222222-2222-4222-8222-222222222222",
  unitId: "33333333-3333-4333-8333-333333333333",
  vehicleId: "44444444-4444-4444-8444-444444444444",
};

describe("parseDriverTripAssignmentCandidate", () => {
  it("accepts only the opaque identifiers needed for a candidate assignment", () => {
    expect(parseDriverTripAssignmentCandidate(assignment)).toEqual(assignment);
  });

  it("rejects unexpected fields", () => {
    expect(
      parseDriverTripAssignmentCandidate({
        ...assignment,
        unexpectedKey: true,
      }),
    ).toBeNull();
  });

  it("rejects malformed or missing identifiers", () => {
    expect(
      parseDriverTripAssignmentCandidate({
        ...assignment,
        driverId: "not-a-uuid",
      }),
    ).toBeNull();
    expect(
      parseDriverTripAssignmentCandidate({
        activityId: assignment.activityId,
        unitId: assignment.unitId,
        vehicleId: assignment.vehicleId,
      }),
    ).toBeNull();
  });

  it("rejects non-record payloads", () => {
    expect(parseDriverTripAssignmentCandidate(null)).toBeNull();
    expect(parseDriverTripAssignmentCandidate([assignment])).toBeNull();
  });
});
