export type BeneficiaryIdentityInput = {
  readonly fullName: string;
  readonly socialName: string | null;
};

type DataProperty = PropertyDescriptor & { value: unknown };

/**
 * Returns the canonical digits-only CPF representation for approved write paths.
 * This parser does not authorize collection; callers must apply the approved
 * purpose and field-level access policy before storing the value.
 */
export function normalizeCpfDigits(value: string): string | null {
  const trimmed = value.trim();
  if (!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(trimmed)) return null;
  const digits = trimmed.replaceAll(/\D/g, "");
  if (/^(\d)\1{10}$/.test(digits)) return null;

  const checkDigit = (length: number, initialWeight: number) => {
    let sum = 0;
    for (let index = 0; index < length; index += 1) {
      sum += Number(digits[index]) * (initialWeight - index);
    }
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };

  if (
    checkDigit(9, 10) !== Number(digits[9]) ||
    checkDigit(10, 11) !== Number(digits[10])
  ) {
    return null;
  }
  return digits;
}

/**
 * Returns a canonical digits-only phone representation for approved write
 * paths. A stored number never implies consent or permission to contact.
 */
export function normalizePhoneDigits(value: string): string | null {
  const trimmed = value.trim();
  if (!/^\+?[\d().\-\s]+$/.test(trimmed)) return null;
  const digits = trimmed.replaceAll(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

function isDataProperty(
  value: PropertyDescriptor | undefined,
): value is DataProperty {
  return value !== undefined && Object.hasOwn(value, "value");
}

function normalizedName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length > 0 && normalized.length <= 200 ? normalized : null;
}

/**
 * Parses only the minimum draft identity fields accepted by the M03 schema.
 * Provenance, unit context, and any additional personal fields are rejected.
 */
export function parseBeneficiaryIdentityInput(
  input: unknown,
): BeneficiaryIdentityInput | null {
  try {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
      return null;
    }

    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) return null;

    const properties = Object.getOwnPropertyDescriptors(input);
    const keys = Reflect.ownKeys(properties);
    if (
      keys.some((key) => key !== "fullName" && key !== "socialName") ||
      !Object.hasOwn(properties, "fullName")
    ) {
      return null;
    }

    const fullNameProperty = properties.fullName;
    if (!isDataProperty(fullNameProperty)) return null;
    const fullName = normalizedName(fullNameProperty.value);
    if (fullName === null) return null;

    let socialName: string | null = null;
    if (Object.hasOwn(properties, "socialName")) {
      const socialNameProperty = properties.socialName;
      if (!isDataProperty(socialNameProperty)) return null;
      if (socialNameProperty.value !== null) {
        const normalizedSocialName = normalizedName(socialNameProperty.value);
        if (normalizedSocialName === null) return null;
        socialName = normalizedSocialName;
      }
    }

    return { fullName, socialName };
  } catch {
    return null;
  }
}
