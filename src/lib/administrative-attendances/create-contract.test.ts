import { describe, expect, it } from "vitest";
import { parseAdministrativeAttendanceCreateCandidate } from "./create-contract";

const beneficiaryId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const unitId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

describe("M09 candidate create contract", () => {
  it("accepts minimum references without inventing an origin link", () => {
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId,
        serviceId,
        unitId,
      }),
    ).toEqual({ beneficiaryId, serviceId, unitId });
  });

  it("accepts optional references only when provided", () => {
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId,
        serviceId,
        unitId,
        requestId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        modality: "candidate",
        requiresReturn: false,
      }),
    ).toMatchObject({
      beneficiaryId,
      serviceId,
      unitId,
      requiresReturn: false,
    });
  });

  it.each([null, [], "value", { beneficiaryId, serviceId }])(
    "rejects malformed envelope %j",
    (input) => {
      expect(parseAdministrativeAttendanceCreateCandidate(input)).toBeNull();
    },
  );

  it("rejects invalid identifiers and malformed optional links", () => {
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId: "not-a-uuid",
        serviceId,
        unitId,
      }),
    ).toBeNull();
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId,
        serviceId,
        unitId,
        appointmentId: "invalid",
      }),
    ).toBeNull();
  });

  it.each([
    { diagnosis: "synthetic" },
    { clinicalNote: "synthetic" },
    { therapeuticProgress: "synthetic" },
    { clinicalDocumentId: "synthetic" },
  ])("rejects unapproved clinical or unknown fields %j", (extra) => {
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId,
        serviceId,
        unitId,
        ...extra,
      }),
    ).toBeNull();
  });

  it("rejects malformed candidate values and invalid idempotency keys", () => {
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId,
        serviceId,
        unitId,
        requiresReturn: "yes",
      }),
    ).toBeNull();
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId,
        serviceId,
        unitId,
        idempotencyKey: " ",
      }),
    ).toBeNull();
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId,
        serviceId,
        unitId,
        idempotencyKey: "x".repeat(129),
      }),
    ).toBeNull();
  });

  it("accepts ordered UTC attendance timestamps and rejects invalid chronology", () => {
    expect(
      parseAdministrativeAttendanceCreateCandidate({
        beneficiaryId,
        serviceId,
        unitId,
        startedAt: "2026-12-21T10:00:00Z",
        endedAt: "2026-12-21T10:30:00Z",
      }),
    ).not.toBeNull();
    for (const [startedAt, endedAt] of [
      ["2026-12-21T10:00:00Z", "2026-12-21T10:00:00Z"],
      ["2026-12-21T10:30:00Z", "2026-12-21T10:00:00Z"],
      ["2026-12-21", "2026-12-21T10:30:00Z"],
      ["2026-02-30T10:00:00Z", "2026-03-01T10:30:00Z"],
    ]) {
      expect(
        parseAdministrativeAttendanceCreateCandidate({
          beneficiaryId,
          serviceId,
          unitId,
          startedAt,
          endedAt,
        }),
      ).toBeNull();
    }
  });
});
