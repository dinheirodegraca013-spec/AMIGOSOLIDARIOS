import { describe, expect, it } from "vitest";
import { parseReferralCandidateInput } from "./input";

const beneficiaryId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("M08 referral candidate input validation", () => {
  it("accepts structural fields present in the local schema candidate", () => {
    expect(
      parseReferralCandidateInput({
        beneficiaryId,
        requestId: null,
        originDepartmentId: null,
        destinationDepartmentId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        externalDestination: null,
        responsibleUserId: null,
        reason: "Encaminhamento administrativo",
        dueAt: "2026-12-15T12:00:00.000Z",
      }),
    ).toMatchObject({ beneficiaryId, reason: "Encaminhamento administrativo" });
  });

  it("normalizes UUID case and allows only the required beneficiary field", () => {
    expect(
      parseReferralCandidateInput({
        beneficiaryId: beneficiaryId.toUpperCase(),
      })?.beneficiaryId,
    ).toBe(beneficiaryId);
  });

  it.each([
    null,
    [],
    {},
    { beneficiaryId, unexpected: "value" },
    { beneficiaryId, requestId: "not-a-uuid" },
    { beneficiaryId, dueAt: "not-a-date" },
    { beneficiaryId, reason: " padded " },
  ])("rejects malformed or unsupported input %#", (value) => {
    expect(parseReferralCandidateInput(value)).toBeNull();
  });
});
