import { describe, expect, it } from "vitest";
import {
  type AuthorizationAssignment,
  type AuthorizationGrant,
  isAuthorized,
  type ResolvedAuthorizationPrincipal,
} from "./authorization";

const now = "2026-12-14T12:00:00.000Z";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const assignmentId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const clinicalPermissionCandidate = "health.physiotherapy.record.read";

function makePrincipal(
  roleCode: AuthorizationAssignment["roleCode"],
  permissionCode?: string,
): ResolvedAuthorizationPrincipal {
  const scope = { type: "unit", unitId } as const;
  const assignment: AuthorizationAssignment = {
    roleCode,
    active: true,
    approved: true,
    scope,
    unitAssignmentId: assignmentId,
    activeUnitAssignmentId: assignmentId,
    validFrom: "2026-12-01T00:00:00.000Z",
    validUntil: null,
  };
  const grants: AuthorizationGrant[] = permissionCode
    ? [
        {
          roleCode,
          permissionCode,
          active: true,
          approved: true,
          scope,
          validFrom: "2026-12-01T00:00:00.000Z",
          validUntil: null,
        },
      ]
    : [];

  return {
    serverResolved: true,
    subjectId: "11111111-1111-4111-8111-111111111111",
    accountActive: true,
    assignments: [assignment],
    grants,
  } as unknown as ResolvedAuthorizationPrincipal;
}

describe("M14 clinical access gate", () => {
  it("denies a physiotherapist role without an explicit clinical grant", () => {
    const principal = makePrincipal("PHYSIOTHERAPIST");

    expect(
      isAuthorized(
        principal,
        {
          permissionCode: clinicalPermissionCandidate,
          scope: { type: "unit", unitId },
        },
        now,
      ),
    ).toBe(false);
  });

  it("does not let an administrative grant authorize a M14 clinical record", () => {
    const principal = makePrincipal(
      "SUPER_ADMIN",
      "beneficiary.admin_timeline.read",
    );

    expect(
      isAuthorized(
        principal,
        {
          permissionCode: clinicalPermissionCandidate,
          scope: { type: "unit", unitId },
        },
        now,
      ),
    ).toBe(false);
  });
});
