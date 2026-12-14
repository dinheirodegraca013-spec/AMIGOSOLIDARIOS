import { describe, expect, it } from "vitest";
import { parseBeneficiaryIdentityInput } from "./identity-input";

describe("parseBeneficiaryIdentityInput", () => {
  it("accepts and trims the required name and optional social name", () => {
    expect(
      parseBeneficiaryIdentityInput({
        fullName: "  Pessoa Sintética  ",
        socialName: "  Nome Social  ",
      }),
    ).toEqual({ fullName: "Pessoa Sintética", socialName: "Nome Social" });
  });

  it("normalizes an omitted or null social name to null", () => {
    expect(parseBeneficiaryIdentityInput({ fullName: "Pessoa" })).toEqual({
      fullName: "Pessoa",
      socialName: null,
    });
    expect(
      parseBeneficiaryIdentityInput({ fullName: "Pessoa", socialName: null }),
    ).toEqual({ fullName: "Pessoa", socialName: null });
  });

  it.each([
    null,
    undefined,
    [],
    "Pessoa",
    1,
    { fullName: 1 },
    { fullName: "  " },
    { fullName: "\u00a0\u2003" },
    { fullName: "Pessoa", socialName: 1 },
    { fullName: "Pessoa", socialName: undefined },
    { fullName: "Pessoa", socialName: "\u00a0\u2003" },
    { fullName: "Pessoa", createdBy: "id" },
    { fullName: "Pessoa", createdAt: "now" },
    { fullName: "Pessoa", originUnitId: "unit" },
    { fullName: "Pessoa", cpf: "123" },
  ])("rejects invalid or unexpected input: %j", (value) => {
    expect(parseBeneficiaryIdentityInput(value)).toBeNull();
  });

  it("does not mutate the provided object", () => {
    const input = { fullName: "  Pessoa  ", socialName: "  Social  " };
    const before = { ...input };

    expect(parseBeneficiaryIdentityInput(input)).toEqual({
      fullName: "Pessoa",
      socialName: "Social",
    });
    expect(input).toEqual(before);
  });

  it("rejects arrays, symbols, and non-plain objects", () => {
    expect(parseBeneficiaryIdentityInput([])).toBeNull();
    expect(
      parseBeneficiaryIdentityInput({
        fullName: "Pessoa",
        [Symbol("extra")]: true,
      }),
    ).toBeNull();
    expect(
      parseBeneficiaryIdentityInput(
        Object.assign(Object.create({ inherited: true }), {
          fullName: "Pessoa",
        }),
      ),
    ).toBeNull();
  });

  it("rejects accessors without evaluating them", () => {
    let getterCalled = false;
    const input = Object.defineProperty({}, "fullName", {
      get() {
        getterCalled = true;
        return "Pessoa";
      },
    });

    expect(parseBeneficiaryIdentityInput(input)).toBeNull();
    expect(getterCalled).toBe(false);
  });
});
