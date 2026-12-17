export type AuthorizedUnit = { id: string; name: string };
export type BeneficiaryIdentity = {
  id: string;
  fullName: string;
  socialName: string | null;
  profileVersion?: number;
};
export type BeneficiaryPage = {
  beneficiaries: BeneficiaryIdentity[];
  nextPage: number | null;
  canUpdate: boolean;
};
export type BeneficiarySearchMode = "name" | "id";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function buildReceptionRegistrationPath(
  unitId: string,
  beneficiaryId: string,
): string | null {
  if (!UUID_PATTERN.test(unitId) || !UUID_PATTERN.test(beneficiaryId))
    return null;
  const params = new URLSearchParams({
    beneficiaryId: beneficiaryId.toLowerCase(),
  });
  return `/workspace/units/${encodeURIComponent(unitId.toLowerCase())}/reception?${params.toString()}`;
}

export function buildRequestCreationPath(
  unitId: string,
  beneficiaryId: string,
): string | null {
  if (!UUID_PATTERN.test(unitId) || !UUID_PATTERN.test(beneficiaryId))
    return null;
  const params = new URLSearchParams({
    beneficiaryId: beneficiaryId.toLowerCase(),
  });
  return `/workspace/units/${encodeURIComponent(unitId.toLowerCase())}/requests?${params.toString()}`;
}

export function buildBeneficiaryListPath(
  unitId: string,
  page: number,
  query = "",
  mode: BeneficiarySearchMode = "name",
): string {
  const params = new URLSearchParams({ page: String(page) });
  const normalizedQuery = query.trim();
  if (mode === "id") {
    if (UUID_PATTERN.test(normalizedQuery)) {
      params.set("mode", "id");
      params.set("q", normalizedQuery.toLowerCase());
    }
  } else {
    const queryLength = Array.from(normalizedQuery).length;
    if (queryLength >= 3 && queryLength <= 100)
      params.set("q", normalizedQuery);
  }
  return `/api/units/${encodeURIComponent(unitId)}/beneficiaries?${params.toString()}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(
  value: Record<string, unknown>,
  allowed: string[],
): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}

export function parseAuthorizedUnits(value: unknown): AuthorizedUnit[] | null {
  if (!isRecord(value) || value.ok !== true || !Array.isArray(value.units))
    return null;
  const units: AuthorizedUnit[] = [];
  for (const item of value.units) {
    if (
      !isRecord(item) ||
      !hasOnlyKeys(item, ["id", "name", "code", "status"]) ||
      typeof item.id !== "string" ||
      !UUID_PATTERN.test(item.id) ||
      typeof item.name !== "string" ||
      item.name.trim().length === 0 ||
      (item.code !== null && typeof item.code !== "string") ||
      typeof item.status !== "string"
    )
      return null;
    if (item.status === "active")
      units.push({ id: item.id.toLowerCase(), name: item.name });
  }
  return units;
}

export function parseBeneficiaryList(value: unknown): BeneficiaryPage | null {
  if (
    !isRecord(value) ||
    value.ok !== true ||
    !Array.isArray(value.beneficiaries) ||
    (value.nextPage !== null &&
      (typeof value.nextPage !== "number" ||
        !Number.isInteger(value.nextPage) ||
        value.nextPage < 2))
  )
    return null;
  if (value.canUpdate !== undefined && typeof value.canUpdate !== "boolean")
    return null;
  const beneficiaries: BeneficiaryIdentity[] = [];
  for (const item of value.beneficiaries) {
    if (
      !isRecord(item) ||
      !hasOnlyKeys(item, ["id", "fullName", "socialName", "profileVersion"]) ||
      typeof item.id !== "string" ||
      !UUID_PATTERN.test(item.id) ||
      typeof item.fullName !== "string" ||
      (item.socialName !== null && typeof item.socialName !== "string") ||
      (item.profileVersion !== undefined &&
        (typeof item.profileVersion !== "number" ||
          !Number.isSafeInteger(item.profileVersion) ||
          item.profileVersion < 1))
    )
      return null;
    beneficiaries.push({
      id: item.id.toLowerCase(),
      fullName: item.fullName,
      socialName: item.socialName,
      ...(typeof item.profileVersion === "number"
        ? { profileVersion: item.profileVersion }
        : {}),
    });
  }
  return {
    beneficiaries,
    nextPage: value.nextPage,
    canUpdate: value.canUpdate === true,
  };
}
