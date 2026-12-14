/**
 * Role codes from the SIGS 2.1 RBAC proposal.
 *
 * This catalog only recognizes role identifiers. It does not prove that a
 * person holds a role or authorize access. Role assignment and permission
 * checks must come from a trusted server-side source, never user metadata.
 */
export const roleCatalog = [
  { code: "SUPER_ADMIN", status: "base" },
  { code: "DIRECTOR", status: "base" },
  { code: "COUNCIL_MEMBER", status: "candidate" },
  { code: "MANAGER", status: "base" },
  { code: "RECEPTIONIST", status: "base" },
  { code: "DOCTOR", status: "base" },
  { code: "NURSE", status: "base" },
  { code: "PSYCHOLOGIST", status: "base" },
  { code: "PHYSIOTHERAPIST", status: "base" },
  { code: "HOME_CARE_PSYCHOLOGIST", status: "base" },
  { code: "HOME_CARE_PHYSIOTHERAPIST", status: "base" },
  { code: "DRIVER", status: "base" },
  { code: "TEACHER", status: "base" },
  { code: "SOCIAL_ASSISTANCE", status: "base" },
  { code: "BENEFIT_OPERATOR", status: "base" },
  { code: "INVENTORY_OPERATOR", status: "base" },
  { code: "FINANCIAL_OPERATOR", status: "base" },
  { code: "ASSET_OPERATOR", status: "base" },
  { code: "AUDITOR", status: "base" },
  { code: "VOLUNTEER", status: "base" },
] as const;

export type RoleCode = (typeof roleCatalog)[number]["code"];
export type BaseRoleCode = Extract<
  (typeof roleCatalog)[number],
  { status: "base" }
>["code"];
export type CandidateRoleCode = Extract<
  (typeof roleCatalog)[number],
  { status: "candidate" }
>["code"];

const roleCodeSet: ReadonlySet<string> = new Set(
  roleCatalog.map(({ code }) => code),
);

/** Checks catalog membership only; it is not an authorization decision. */
export function isRoleCode(value: unknown): value is RoleCode {
  return typeof value === "string" && roleCodeSet.has(value);
}
