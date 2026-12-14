import { describe, expect, it } from "vitest";
import {
  type AuthorizationAssignment,
  type AuthorizationGrant,
  type AuthorizationScope,
  isAuthorized,
  type ResolvedAuthorizationPrincipal,
} from "../authz/authorization";

// Candidate permission identifiers for model-level tests only. This does not
// register grants or enable any M12 route, table, or clinical workflow.
const medicalRead = "clinical.medical_record.read";
const nursingRead = "clinical.nursing_record.read";
const unitA: AuthorizationScope = {
  type: "unit",
  unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
};
const unitB: AuthorizationScope = {
  type: "unit",
  unitId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
};
const validFrom = "2026-12-01T00:00:00.000Z";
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
    validFrom,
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
    validFrom,
    validUntil: null,
  };
}

function principal(
  roleCode: AuthorizationAssignment["roleCode"],
  grants: readonly AuthorizationGrant[],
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

describe("M12 candidate authorization boundary", () => {
  it("denies clinical reads when no explicit grant exists", () => {
    expect(
      isAuthorized(
        principal("DOCTOR", []),
        {
          permissionCode: medicalRead,
          scope: unitA,
        },
        now,
      ),
    ).toBe(false);
  });

  it("does not infer medical access from a nursing permission", () => {
    expect(
      isAuthorized(
        principal("NURSE", [grant("NURSE", nursingRead)]),
        { permissionCode: medicalRead, scope: unitA },
        now,
      ),
    ).toBe(false);
  });

  it("requires a grant for the exact role and unit", () => {
    expect(
      isAuthorized(
        principal("NURSE", [grant("NURSE", medicalRead, unitA)]),
        { permissionCode: medicalRead, scope: unitB },
        now,
      ),
    ).toBe(false);
  });

  it("accepts an exact role, permission, and unit grant in the model", () => {
    expect(
      isAuthorized(
        principal("DOCTOR", [grant("DOCTOR", medicalRead)]),
        { permissionCode: medicalRead, scope: unitA },
        now,
      ),
    ).toBe(true);
  });
});
