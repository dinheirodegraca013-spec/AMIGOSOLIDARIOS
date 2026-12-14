export type BeneficiaryIdentityInput = {
  readonly fullName: string;
  readonly socialName: string | null;
};

type DataProperty = PropertyDescriptor & { value: unknown };

function isDataProperty(
  value: PropertyDescriptor | undefined,
): value is DataProperty {
  return value !== undefined && Object.hasOwn(value, "value");
}

function normalizedName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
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
