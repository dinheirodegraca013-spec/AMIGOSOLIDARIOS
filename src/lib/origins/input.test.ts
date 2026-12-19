import { describe, expect, it } from "vitest";
import { parseBeneficiaryOriginCandidateInput } from "./input";

const beneficiaryId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const originId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const serviceId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

describe("M04 beneficiary origin candidate input", () => {
  it("accepts only catalog identifiers and normalizes UUID case", () => {
    expect(
      parseBeneficiaryOriginCandidateInput({
        beneficiaryId: beneficiaryId.toUpperCase(),
        originId: originId.toUpperCase(),
        serviceId: serviceId.toUpperCase(),
      }),
    ).toEqual({ beneficiaryId, originId, serviceId });
  });

  it("allows the optional service link to be omitted or null", () => {
    expect(
      parseBeneficiaryOriginCandidateInput({ beneficiaryId, originId }),
    ).toEqual({ beneficiaryId, originId });
    expect(
      parseBeneficiaryOriginCandidateInput({
        beneficiaryId,
        originId,
        serviceId: null,
      }),
    ).toEqual({ beneficiaryId, originId, serviceId: null });
  });

  it.each([
    null,
    [],
    {},
    { beneficiaryId, originId, serviceId: "not-a-uuid" },
    { beneficiaryId: [...beneficiaryId], originId },
    { beneficiaryId, originId: [...originId] },
    { beneficiaryId: 42, originId },
    { beneficiaryId, originId, party: "sample" },
    { beneficiaryId, originId, votePreference: "sample" },
    { beneficiaryId, originId, referrerName: "Synthetic Person" },
    { beneficiaryId, originId, channelId: serviceId },
    {
      beneficiaryId,
      originId,
      createdBy: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    },
    { beneficiaryId, originId, createdAt: "2026-12-14T12:00:00.000Z" },
  ])("rejects invalid or unapproved fields %#", (value) => {
    expect(parseBeneficiaryOriginCandidateInput(value)).toBeNull();
  });
});
