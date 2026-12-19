import { describe, expect, it } from "vitest";
import {
  normalizeCpfDigits,
  normalizePhoneDigits,
  parseBeneficiaryIdentityInput,
} from "./identity-input";

describe("normalizeCpfDigits", () => {
  it.each(["52998224725", "529.982.247-25", " 529.982.247-25 "])(
    "normalizes a valid CPF input to canonical digits: %s",
    (value) => {
      expect(normalizeCpfDigits(value)).toBe("52998224725");
    },
  );

  it.each([
    "123.456.789-01",
    "11111111111",
    "529-982-247-25",
    "52998224724",
    "529.982.247 25",
    "５２９９８２２４７２５",
    "123",
  ])("rejects invalid CPF input: %s", (value) => {
    expect(normalizeCpfDigits(value)).toBeNull();
  });
});

describe("normalizePhoneDigits", () => {
  it.each([
    ["11999999999", "11999999999"],
    ["(11) 99999-9999", "11999999999"],
    ["+55 (11) 99999-9999", "5511999999999"],
    ["  +1 202.555.0123  ", "12025550123"],
  ])("normalizes phone input to digits-only: %s", (value, expected) => {
    expect(normalizePhoneDigits(value)).toBe(expected);
  });

  it.each([
    "1234567",
    "(11) CALL-ME",
    "(11) 99999-9999 ext. 2",
    "",
    "++12345678",
    "１２３４５６７８",
    "1".repeat(16),
  ])("rejects invalid phone input: %s", (value) => {
    expect(normalizePhoneDigits(value)).toBeNull();
  });
});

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

  it("accepts names up to 200 characters and rejects longer values", () => {
    expect(
      parseBeneficiaryIdentityInput({ fullName: "N".repeat(200) }),
    ).not.toBeNull();
    expect(
      parseBeneficiaryIdentityInput({ fullName: "N".repeat(201) }),
    ).toBeNull();
    expect(
      parseBeneficiaryIdentityInput({
        fullName: "Pessoa",
        socialName: "N".repeat(201),
      }),
    ).toBeNull();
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
