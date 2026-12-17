import { describe, expect, it } from "vitest";
import {
  buildBeneficiaryListPath,
  buildReceptionRegistrationPath,
  buildRequestCreationPath,
  parseAuthorizedUnits,
  parseBeneficiaryList,
} from "./data-contract";

const unitId = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";
const personId = "6ba7b811-9dad-41d1-80b4-00c04fd430c8";

describe("beneficiaries UI response contracts", () => {
  it("builds the reception link with only unit and beneficiary UUIDs", () => {
    expect(buildReceptionRegistrationPath(unitId, personId)).toBe(
      `/workspace/units/${unitId}/reception?beneficiaryId=${personId}`,
    );
    expect(buildReceptionRegistrationPath("invalid", personId)).toBeNull();
    expect(buildReceptionRegistrationPath(unitId, "invalid")).toBeNull();
  });

  it("builds the request link with only unit and beneficiary UUIDs", () => {
    expect(buildRequestCreationPath(unitId, personId)).toBe(
      `/workspace/units/${unitId}/requests?beneficiaryId=${personId}`,
    );
    expect(buildRequestCreationPath("invalid", personId)).toBeNull();
    expect(buildRequestCreationPath(unitId, "invalid")).toBeNull();
  });

  it("builds an encoded search path and preserves q across pages", () => {
    expect(buildBeneficiaryListPath(unitId, 1, " Ana Silva ")).toBe(
      `/api/units/${unitId}/beneficiaries?page=1&q=Ana+Silva`,
    );
    expect(buildBeneficiaryListPath(unitId, 2, "Ana Silva")).toBe(
      `/api/units/${unitId}/beneficiaries?page=2&q=Ana+Silva`,
    );
    expect(buildBeneficiaryListPath(unitId, 1)).toBe(
      `/api/units/${unitId}/beneficiaries?page=1`,
    );
    expect(buildBeneficiaryListPath(unitId, 1, "ab")).toBe(
      `/api/units/${unitId}/beneficiaries?page=1`,
    );
    expect(buildBeneficiaryListPath(unitId, 1, "🙂".repeat(100))).toContain(
      "&q=",
    );
    expect(buildBeneficiaryListPath(unitId, 1, "🙂".repeat(101))).toBe(
      `/api/units/${unitId}/beneficiaries?page=1`,
    );
  });

  it("supports exact internal-ID search and rejects malformed IDs", () => {
    expect(
      buildBeneficiaryListPath(unitId, 1, ` ${personId.toUpperCase()} `, "id"),
    ).toBe(`/api/units/${unitId}/beneficiaries?page=1&mode=id&q=${personId}`);
    expect(buildBeneficiaryListPath(unitId, 1, "not-an-id", "id")).toBe(
      `/api/units/${unitId}/beneficiaries?page=1`,
    );
  });

  it("accepts only units returned in a successful authorized response", () => {
    expect(
      parseAuthorizedUnits({
        ok: true,
        units: [
          { id: unitId, name: "Unidade A", code: null, status: "active" },
          { id: personId, name: "Inativa", code: "B", status: "inactive" },
        ],
      }),
    ).toEqual([{ id: unitId, name: "Unidade A" }]);
  });

  it.each([
    null,
    { ok: false, units: [{ id: unitId, name: "inventada", status: "active" }] },
    {
      ok: true,
      units: [{ id: "not-a-uuid", name: "Unidade", status: "active" }],
    },
    {
      ok: true,
      units: [
        {
          id: unitId,
          name: "Unidade",
          status: "active",
          originUnitId: personId,
        },
      ],
    },
  ])("fails closed for malformed or unsuccessful unit payloads", (value) => {
    expect(parseAuthorizedUnits(value)).toBeNull();
  });

  it("accepts an identity-only beneficiary list", () => {
    expect(
      parseBeneficiaryList({
        ok: true,
        canUpdate: false,
        nextPage: null,
        beneficiaries: [
          { id: personId, fullName: "Pessoa", socialName: "Social" },
        ],
      }),
    ).toEqual({
      beneficiaries: [
        { id: personId, fullName: "Pessoa", socialName: "Social" },
      ],
      nextPage: null,
      canUpdate: false,
    });
  });

  it.each([
    null,
    {
      ok: false,
      nextPage: null,
      beneficiaries: [{ id: personId, fullName: "Pessoa", socialName: null }],
    },
    {
      ok: true,
      nextPage: null,
      beneficiaries: [
        { id: personId, fullName: "Pessoa", socialName: null, cpf: "123" },
      ],
    },
    {
      ok: true,
      nextPage: null,
      beneficiaries: [{ id: "bad", fullName: "Pessoa", socialName: null }],
    },
    { ok: true, nextPage: 1, beneficiaries: [] },
    { ok: true, beneficiaries: [] },
    { ok: true, nextPage: null, beneficiaries: [], canUpdate: "true" },
  ])("fails closed for malformed or unsuccessful list payloads", (value) => {
    expect(parseBeneficiaryList(value)).toBeNull();
  });

  it("accepts the server-provided next page", () => {
    expect(
      parseBeneficiaryList({ ok: true, beneficiaries: [], nextPage: 3 }),
    ).toEqual({ beneficiaries: [], nextPage: 3, canUpdate: false });
  });

  it("accepts update controls only when the server explicitly grants permission", () => {
    expect(
      parseBeneficiaryList({
        ok: true,
        canUpdate: true,
        beneficiaries: [],
        nextPage: null,
      }),
    ).toEqual({ beneficiaries: [], nextPage: null, canUpdate: true });
  });
});
