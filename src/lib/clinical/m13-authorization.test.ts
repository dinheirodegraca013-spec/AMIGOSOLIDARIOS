import { describe, expect, it } from "vitest";
import {
  type AuthorizationAssignment,
  type AuthorizationGrant,
  type AuthorizationScope,
  isAuthorized,
  type ResolvedAuthorizationPrincipal,
} from "../authz/authorization";

// Candidate identifier used only to verify default-deny behavior. This test
// does not register a permission, grant access, or enable an M13 workflow.
const psychologyReadCandidate = "clinical.psychology_record.read";
const unitA: AuthorizationScope = {
  type: "unit",
  unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
};
const unitB: AuthorizationScope = {
  type: "unit",
  unitId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
};
const now = "2026-12-14T12:00:00.000Z";

function assignment(
  roleCode: AuthorizationAssignment["roleCode"],
  scope: AuthorizationScope = unitA,
): AuthorizationAssignment {
  const unitAssignmentId =
    scope.type === "unit" ? "cccccccc-cccc-4ccc-8ccc-cccccccccccc" : null;
  return {
    roleCode,
    active: true,
    approved: true,
    scope,
    unitAssignmentId,
    activeUnitAssignmentId: unitAssignmentId,
    validFrom: "2026-12-01T00:00:00.000Z",
    validUntil: null,
  };
}

function grant(
  roleCode: AuthorizationGrant["roleCode"],
  permissionCode: string,
  scope: AuthorizationScope = unitA,
): AuthorizationGrant {
  return {
    roleCode,
    permissionCode,
    active: true,
    approved: true,
    scope,
    validFrom: "2026-12-01T00:00:00.000Z",
    validUntil: null,
  };
}

function principal(
  roleCode: AuthorizationAssignment["roleCode"],
  grants: readonly AuthorizationGrant[] = [],
  scope: AuthorizationScope = unitA,
): ResolvedAuthorizationPrincipal {
  return {
    serverResolved: true,
    subjectId: "11111111-1111-4111-8111-111111111111",
    accountActive: true,
    assignments: [assignment(roleCode, scope)],
    grants,
  } as unknown as ResolvedAuthorizationPrincipal;
}

describe("M13 candidate authorization boundary", () => {
  it("denies psychology reads when no explicit clinical grant exists", () => {
    expect(
      isAuthorized(
        principal("PSYCHOLOGIST"),
        { permissionCode: psychologyReadCandidate, scope: unitA },
        now,
      ),
    ).toBe(false);
  });

  it("does not infer psychology access from an administrative timeline grant", () => {
    expect(
      isAuthorized(
        principal("SUPER_ADMIN", [
          grant("SUPER_ADMIN", "beneficiary.admin_timeline.read"),
        ]),
        { permissionCode: psychologyReadCandidate, scope: unitA },
        now,
      ),
    ).toBe(false);
  });

  it("does not infer psychology access from another clinical permission", () => {
    expect(
      isAuthorized(
        principal("NURSE", [grant("NURSE", "clinical.nursing_record.read")]),
        { permissionCode: psychologyReadCandidate, scope: unitA },
        now,
      ),
    ).toBe(false);
  });

  it("denies a psychology grant scoped to a different unit", () => {
    expect(
      isAuthorized(
        principal("PSYCHOLOGIST", [
          grant("PSYCHOLOGIST", psychologyReadCandidate, unitA),
        ]),
        { permissionCode: psychologyReadCandidate, scope: unitB },
        now,
      ),
    ).toBe(false);
  });
});
