import { describe, expect, it } from "vitest";
import {
  getReceptionFormDefinition,
  type ReceptionFormId,
  receptionFormDefinitions,
} from "./form-definitions";

const expectedFields: Record<ReceptionFormId, string[]> = {
  F01: [
    "registrationDate",
    "referral",
    "fullName",
    "address",
    "neighborhood",
    "birthDate",
    "phone",
  ],
  F02: [
    "registrationDate",
    "referral",
    "fullName",
    "rg",
    "cpf",
    "birthDate",
    "susCard",
    "address",
    "neighborhood",
    "postalCode",
    "phone",
  ],
  F03: [
    "registrationDate",
    "referral",
    "fullName",
    "address",
    "neighborhood",
    "birthDate",
    "phone",
  ],
  F04: [
    "registrationDate",
    "referral",
    "fullName",
    "rg",
    "cpf",
    "birthDate",
    "susCard",
    "address",
    "neighborhood",
    "postalCode",
    "phone",
    "professional",
  ],
  F05: [
    "registrationDate",
    "referral",
    "fullName",
    "rg",
    "cpf",
    "birthDate",
    "susCard",
    "address",
    "neighborhood",
    "postalCode",
    "phone",
    "professional",
  ],
  F06: [
    "registrationDate",
    "referral",
    "fullName",
    "rg",
    "cpf",
    "birthDate",
    "susCard",
    "address",
    "neighborhood",
    "postalCode",
    "phone",
    "professional",
  ],
  F07: [
    "registrationDate",
    "referral",
    "fullName",
    "rg",
    "cpf",
    "birthDate",
    "susCard",
    "address",
    "neighborhood",
    "postalCode",
    "phone",
    "professional",
  ],
  F08: [
    "registrationDate",
    "referral",
    "fullName",
    "address",
    "phone",
    "equipmentRequested",
  ],
};

const officialLabels: Record<string, string> = {
  registrationDate: "Data do cadastro",
  referral: "Indicação",
  fullName: "Nome",
  rg: "RG",
  cpf: "CPF",
  birthDate: "Data de nascimento",
  susCard: "Cartão SUS",
  address: "Endereço",
  neighborhood: "Bairro",
  postalCode: "CEP",
  phone: "Telefone",
  professional: "Profissional designado",
  equipmentRequested: "Equipamento solicitado",
};

describe("reception form definitions", () => {
  it("defines exactly F01–F08 and only their official fields", () => {
    expect(receptionFormDefinitions.map(({ id }) => id)).toEqual([
      "F01",
      "F02",
      "F03",
      "F04",
      "F05",
      "F06",
      "F07",
      "F08",
    ]);

    for (const form of receptionFormDefinitions) {
      const ids = form.fields.map(({ id }) => id);
      expect(ids).toEqual(expectedFields[form.id]);
      expect(form.fields.map(({ id, label }) => [id, label])).toEqual(
        expectedFields[form.id].map((id) => [id, officialLabels[id]]),
      );
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("assigns each form an immutable positive version", () => {
    for (const form of receptionFormDefinitions) {
      expect(form.version).toBe(1);
      expect(form.version).toBeGreaterThan(0);
    }
  });

  it("freezes the published form registry and nested field metadata at runtime", () => {
    expect(Object.isFrozen(receptionFormDefinitions)).toBe(true);

    for (const form of receptionFormDefinitions) {
      expect(Object.isFrozen(form)).toBe(true);
      expect(Object.isFrozen(form.fields)).toBe(true);
      for (const field of form.fields) {
        expect(Object.isFrozen(field)).toBe(true);
      }
    }

    const originalLabel = receptionFormDefinitions[0].fields[1].label;
    expect(
      Reflect.set(receptionFormDefinitions[0].fields[1], "label", "Alterado"),
    ).toBe(false);
    expect(receptionFormDefinitions[0].fields[1].label).toBe(originalLabel);
  });

  it("marks registration dates as server generated in every form", () => {
    for (const form of receptionFormDefinitions) {
      const date = form.fields.find(({ id }) => id === "registrationDate");
      expect(date).toMatchObject({
        serverGenerated: true,
        visibleByDefault: true,
      });
    }
  });

  it("keeps RG, CPF, and SUS card hidden unless access is explicitly approved", () => {
    for (const form of receptionFormDefinitions) {
      for (const field of form.fields) {
        if (["rg", "cpf", "susCard"].includes(field.id)) {
          expect(field).toMatchObject({
            restricted: true,
            requiresApprovedAccess: true,
            visibleByDefault: false,
          });
        }
      }
    }
  });

  it("keeps every nonrestricted official field visible and nonrestricted", () => {
    for (const form of receptionFormDefinitions) {
      for (const field of form.fields) {
        if (["rg", "cpf", "susCard"].includes(field.id)) continue;
        if (field.id === "registrationDate") {
          expect(field.serverGenerated).toBe(true);
          continue;
        }
        expect(field).toMatchObject({ visibleByDefault: true });
        expect(field.restricted).toBeUndefined();
        expect(field.requiresApprovedAccess).toBeUndefined();
      }
    }
  });

  it("looks up each known form without creating or mutating definitions", () => {
    const originalIds = receptionFormDefinitions.map(({ id }) => id);
    expect(getReceptionFormDefinition("F08").name).toBe(
      "Equipamentos hospitalares",
    );
    expect(receptionFormDefinitions.map(({ id }) => id)).toEqual(originalIds);
  });
});
