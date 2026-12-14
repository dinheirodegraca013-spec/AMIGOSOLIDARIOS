import {
  type ReceptionFormId,
  receptionFormDefinitions,
} from "../reception/form-definitions";
import { normalizeCpfDigits, normalizePhoneDigits } from "./identity-input";

type BeneficiaryProfileFields = Partial<{
  full_name: string;
  rg: string | null;
  cpf: string | null;
  birth_date: string | null;
  sus_card_number: string | null;
  address: string | null;
  neighborhood: string | null;
  postal_code: string | null;
  phone: string | null;
}>;

export type BeneficiaryProfilePatch = {
  readonly formId: ReceptionFormId;
  readonly formVersion: 1;
  readonly update: BeneficiaryProfileFields;
};

type DataProperty = PropertyDescriptor & { value: unknown };

const fieldMap = {
  fullName: "full_name",
  rg: "rg",
  cpf: "cpf",
  birthDate: "birth_date",
  susCard: "sus_card_number",
  address: "address",
  neighborhood: "neighborhood",
  postalCode: "postal_code",
  phone: "phone",
} as const;

const dateOnlyPattern = /^(\d{4})-(\d{2})-(\d{2})$/;

const profileFieldIds = new Set(Object.keys(fieldMap));
const formProfileFields: ReadonlyMap<
  ReceptionFormId,
  ReadonlySet<string>
> = new Map(
  receptionFormDefinitions.map((form) => [
    form.id,
    new Set<string>(
      form.fields.map(({ id }) => id).filter((id) => profileFieldIds.has(id)),
    ),
  ]),
);

function isDataProperty(
  value: PropertyDescriptor | undefined,
): value is DataProperty {
  return value !== undefined && Object.hasOwn(value, "value");
}

function isValidDateOnly(value: string): boolean {
  const match = dateOnlyPattern.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12) return false;

  const daysInMonth = [
    31,
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  if (day < 1 || day > daysInMonth[month - 1]) return false;
  return value <= new Date().toISOString().slice(0, 10);
}

function parseText(
  value: unknown,
  maxLength: number,
  options: { nullable?: boolean } = {},
): string | null | undefined {
  if (value === null && options.nullable) return null;
  if (
    typeof value !== "string" ||
    [...value].some((character) => {
      const codePoint = character.codePointAt(0) ?? 0;
      return codePoint < 32 || codePoint === 127;
    }) ||
    value.trim().length === 0
  ) {
    return undefined;
  }
  const normalized = value.trim();
  return normalized.length <= maxLength ? normalized : undefined;
}

/**
 * Parses only central beneficiary fields present in F01–F08. Request-specific
 * fields and server provenance are deliberately excluded. Parsing never
 * authorizes collection; callers still need the approved AAL2/RBAC path.
 */
export function parseBeneficiaryProfilePatch(
  input: unknown,
): BeneficiaryProfilePatch | null {
  try {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
      return null;
    }
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) return null;

    const descriptors = Object.getOwnPropertyDescriptors(input);
    const keys = Reflect.ownKeys(descriptors);
    const formIdProperty = descriptors.formId;
    const formVersionProperty = descriptors.formVersion;
    if (
      !isDataProperty(formIdProperty) ||
      !isDataProperty(formVersionProperty) ||
      typeof formIdProperty.value !== "string" ||
      formVersionProperty.value !== 1 ||
      !formProfileFields.has(formIdProperty.value as ReceptionFormId)
    ) {
      return null;
    }
    const formId = formIdProperty.value as ReceptionFormId;
    const allowedFields = formProfileFields.get(formId);
    if (
      keys.length <= 2 ||
      !allowedFields ||
      keys.some(
        (key) =>
          key !== "formId" &&
          key !== "formVersion" &&
          (typeof key !== "string" ||
            !Object.hasOwn(fieldMap, key) ||
            !allowedFields.has(key)),
      )
    ) {
      return null;
    }

    const patch: BeneficiaryProfileFields = {};
    const mutablePatch = patch as Record<string, string | null | undefined>;
    for (const key of keys.filter(
      (candidate): candidate is keyof typeof fieldMap =>
        typeof candidate === "string" && Object.hasOwn(fieldMap, candidate),
    )) {
      const descriptor = descriptors[key];
      if (!isDataProperty(descriptor)) return null;
      const value = descriptor.value;
      const column = fieldMap[key];

      if (key === "fullName") {
        const normalized = parseText(value, 200);
        if (normalized === undefined || normalized === null) return null;
        patch.full_name = normalized;
        continue;
      }

      if (value === null) {
        mutablePatch[column] = null;
        continue;
      }

      if (key === "cpf") {
        if (typeof value !== "string") return null;
        const normalized = normalizeCpfDigits(value);
        if (!normalized) return null;
        patch.cpf = normalized;
        continue;
      }

      if (key === "phone") {
        if (typeof value !== "string") return null;
        const normalized = normalizePhoneDigits(value);
        if (!normalized) return null;
        patch.phone = normalized;
        continue;
      }

      if (key === "birthDate") {
        if (typeof value !== "string" || !isValidDateOnly(value)) return null;
        patch.birth_date = value;
        continue;
      }

      if (key === "susCard") {
        if (
          typeof value !== "string" ||
          !/^[\d\s.-]+$/.test(value) ||
          value.replaceAll(/\D/g, "").length !== 15
        ) {
          return null;
        }
        patch.sus_card_number = value.replaceAll(/\D/g, "");
        continue;
      }

      if (key === "postalCode") {
        if (typeof value !== "string" || !/^\d{5}-?\d{3}$/.test(value.trim())) {
          return null;
        }
        patch.postal_code = value.replaceAll(/\D/g, "");
        continue;
      }

      const maxLength = key === "rg" ? 32 : key === "neighborhood" ? 160 : 500;
      const normalized = parseText(value, maxLength, { nullable: true });
      if (normalized === undefined) return null;
      mutablePatch[column] = normalized;
    }

    return { formId, formVersion: 1, update: patch };
  } catch {
    return null;
  }
}
