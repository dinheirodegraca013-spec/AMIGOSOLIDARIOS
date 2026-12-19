const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Minimal structural input for the M04 origin candidate.
 * This is not connected to persistence or authorization. Catalogs and the
 * relationship between an origin and a service remain subject to approval.
 * Actor and timestamp must be derived by the server, never supplied here.
 */
export type BeneficiaryOriginCandidateInput = {
  beneficiaryId: string;
  originId: string;
  serviceId?: string | null;
};

const KEYS = ["beneficiaryId", "originId", "serviceId"] as const;

function optionalUuid(value: unknown): value is string | null | undefined {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && UUID.test(value))
  );
}

export function parseBeneficiaryOriginCandidateInput(
  value: unknown,
): BeneficiaryOriginCandidateInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;

  const row = value as Record<string, unknown>;
  if (
    Object.keys(row).some((key) => !KEYS.includes(key as (typeof KEYS)[number]))
  )
    return null;
  if (typeof row.beneficiaryId !== "string" || !UUID.test(row.beneficiaryId))
    return null;
  if (typeof row.originId !== "string" || !UUID.test(row.originId)) return null;
  if (!optionalUuid(row.serviceId)) return null;

  return {
    beneficiaryId: row.beneficiaryId.toLowerCase(),
    originId: row.originId.toLowerCase(),
    ...(row.serviceId !== undefined
      ? {
          serviceId:
            typeof row.serviceId === "string"
              ? row.serviceId.toLowerCase()
              : null,
        }
      : {}),
  };
}
