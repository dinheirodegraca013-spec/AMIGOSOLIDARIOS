import { describe, expect, it } from "vitest";
import { parseBeneficiaryProfilePatch } from "./profile-patch";

const base = {
  formVersion: 1,
  fullName: " Pessoa Sintética ",
  birthDate: "1990-01-02",
  phone: "+55 (11) 99999-9999",
};

describe("parseBeneficiaryProfilePatch", () => {
  it("normalizes central CPF and phone fields for a form that includes them", () => {
    expect(
      parseBeneficiaryProfilePatch({
        ...base,
        formId: "F02",
        cpf: "529.982.247-25",
      }),
    ).toEqual({
      formId: "F02",
      formVersion: 1,
      update: {
        full_name: "Pessoa Sintética",
        birth_date: "1990-01-02",
        phone: "5511999999999",
        cpf: "52998224725",
      },
    });
  });

  it.each([
    { formId: "F01", cpf: "52998224725" },
    { formId: "F03", cpf: "52998224725" },
    { formId: "F08", cpf: "52998224725" },
  ])("rejects CPF when the selected form does not include it: %j", (extra) => {
    expect(parseBeneficiaryProfilePatch({ ...base, ...extra })).toBeNull();
  });

  it.each([
    { formId: "F02", cpf: "11111111111" },
    { formId: "F02", cpf: "52998224724" },
    { formId: "F02", cpf: "529-982-247-25" },
  ])("rejects invalid CPF values before persistence: %j", (extra) => {
    expect(parseBeneficiaryProfilePatch({ ...base, ...extra })).toBeNull();
  });

  it.each(["1234567", "(11) CALL-ME", "+ +5511999999999"])(
    "rejects invalid phone values before persistence: %s",
    (phone) => {
      expect(
        parseBeneficiaryProfilePatch({ formId: "F01", ...base, phone }),
      ).toBeNull();
    },
  );

  it("rejects request-only fields so profile persistence stays scoped", () => {
    expect(
      parseBeneficiaryProfilePatch({
        formId: "F08",
        formVersion: 1,
        fullName: "Pessoa Sintética",
        phone: "11999999999",
        equipmentRequested: "Cadeira de rodas",
      }),
    ).toBeNull();
  });
});
