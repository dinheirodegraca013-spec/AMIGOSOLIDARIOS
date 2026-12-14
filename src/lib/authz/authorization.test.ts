import { describe, expect, it } from "vitest";
import {
  type AuthorizationAssignment,
  type AuthorizationGrant,
  type AuthorizationRequest,
  type AuthorizationScope,
  isAuthorized,
  type ResolvedAuthorizationPrincipal,
} from "./authorization";
import type { RoleCode } from "./roles";

const now = "2026-12-13T20:00:00.000Z";
const unitA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const unitB = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const unitAssignmentA = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const unitAssignmentB = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const permissionCode = "beneficiary.admin_timeline.read";
const unitScope: AuthorizationScope = { type: "unit", unitId: unitA };

function assignment(
  overrides: Partial<AuthorizationAssignment> = {},
): AuthorizationAssignment {
  return {
    roleCode: "MANAGER",
    active: true,
    approved: true,
    scope: unitScope,
    unitAssignmentId: unitAssignmentA,
    activeUnitAssignmentId: unitAssignmentA,
    validFrom: "2026-12-01T00:00:00.000Z",
    validUntil: null,
    ...overrides,
  };
}

function grant(
  overrides: Partial<AuthorizationGrant> = {},
): AuthorizationGrant {
  return {
    roleCode: "MANAGER",
    permissionCode,
    active: true,
    approved: true,
    scope: unitScope,
    validFrom: "2026-12-01T00:00:00.000Z",
    validUntil: null,
    ...overrides,
  };
}

function principal(
  overrides: Partial<ResolvedAuthorizationPrincipal> = {},
): ResolvedAuthorizationPrincipal {
  return {
    serverResolved: true,
    subjectId: "11111111-1111-4111-8111-111111111111",
    accountActive: true,
    assignments: [assignment()],
    grants: [grant()],
    ...overrides,
  } as unknown as ResolvedAuthorizationPrincipal;
}

const request: AuthorizationRequest = {
  permissionCode,
  scope: unitScope,
};

describe("isAuthorized", () => {
  it("allows only an active, approved, exact role-permission-unit grant", () => {
    expect(isAuthorized(principal(), request, now)).toBe(true);
  });

  it("denies an old role link after readmission creates a new membership period", () => {
    expect(
      isAuthorized(
        principal({
          assignments: [
            assignment({
              unitAssignmentId: unitAssignmentA,
              activeUnitAssignmentId: unitAssignmentB,
            }),
          ],
        }),
        request,
        now,
      ),
    ).toBe(false);
  });

  it("denies a role link whose unit membership ID differs from the active one", () => {
    expect(
      isAuthorized(
        principal({
          assignments: [
            assignment({
              unitAssignmentId: unitAssignmentA,
              activeUnitAssignmentId: unitAssignmentB,
            }),
          ],
        }),
        request,
        now,
      ),
    ).toBe(false);
  });

  it("requires a null unit link for an institution assignment", () => {
    const institutionScope: AuthorizationScope = { type: "institution" };
    expect(
      isAuthorized(
        principal({
          assignments: [
            assignment({
              scope: institutionScope,
              unitAssignmentId: null,
              activeUnitAssignmentId: null,
            }),
          ],
          grants: [grant({ scope: institutionScope })],
        }),
        { permissionCode, scope: institutionScope },
        now,
      ),
    ).toBe(true);
  });

  it("denies an institution assignment that points to a unit membership", () => {
    const institutionScope: AuthorizationScope = { type: "institution" };
    expect(
      isAuthorized(
        principal({
          assignments: [
            assignment({
              scope: institutionScope,
              unitAssignmentId: unitAssignmentA,
            }),
          ],
          grants: [grant({ scope: institutionScope })],
        }),
        { permissionCode, scope: institutionScope },
        now,
      ),
    ).toBe(false);
  });

  it("denies when the authorization snapshot is not server resolved", () => {
    const untrusted = { ...principal(), serverResolved: false };
    expect(
      isAuthorized(
        untrusted as unknown as ResolvedAuthorizationPrincipal,
        request,
        now,
      ),
    ).toBe(false);
  });

  it("denies an inactive account", () => {
    expect(
      isAuthorized(principal({ accountActive: false }), request, now),
    ).toBe(false);
  });

  it.each([
    ["missing assignment", []],
    ["inactive assignment", [assignment({ active: false })]],
    ["unapproved assignment", [assignment({ approved: false })]],
    ["future assignment", [assignment({ validFrom: "2026-12-14T00:00:00Z" })]],
    [
      "expired assignment",
      [
        assignment({
          validFrom: "2026-12-01T00:00:00Z",
          validUntil: "2026-12-13T19:59:59Z",
        }),
      ],
    ],
  ])("denies with %s", (_label, assignments) => {
    expect(
      isAuthorized(
        principal({ assignments: assignments as AuthorizationAssignment[] }),
        request,
        now,
      ),
    ).toBe(false);
  });

  it("denies when there is no explicit permission grant", () => {
    expect(isAuthorized(principal({ grants: [] }), request, now)).toBe(false);
  });

  it.each([
    ["inactive", grant({ active: false })],
    ["unapproved", grant({ approved: false })],
    ["different permission", grant({ permissionCode: "unit.manage.read" })],
  ])("denies an %s grant", (_label, candidate) => {
    expect(isAuthorized(principal({ grants: [candidate] }), request, now)).toBe(
      false,
    );
  });

  it("does not inherit a grant from a different role in the hierarchy", () => {
    expect(
      isAuthorized(
        principal({
          assignments: [assignment({ roleCode: "MANAGER" })],
          grants: [grant({ roleCode: "SUPER_ADMIN" })],
        }),
        request,
        now,
      ),
    ).toBe(false);
  });

  it("allows multiple roles only when the matching role is explicitly assigned", () => {
    expect(
      isAuthorized(
        principal({
          assignments: [
            assignment({ roleCode: "MANAGER" }),
            assignment({ roleCode: "DIRECTOR" }),
          ],
          grants: [grant({ roleCode: "DIRECTOR" })],
        }),
        request,
        now,
      ),
    ).toBe(true);
  });

  it("does not authorize from user metadata alone", () => {
    const metadataOnly = {
      ...principal({ assignments: [], grants: [] }),
      user_metadata: { role: "SUPER_ADMIN" },
    };
    expect(
      isAuthorized(
        metadataOnly as unknown as ResolvedAuthorizationPrincipal,
        request,
        now,
      ),
    ).toBe(false);
  });

  it("requires an exact unit match and never treats null as a wildcard", () => {
    expect(
      isAuthorized(
        principal({
          grants: [grant({ scope: { type: "unit", unitId: unitB } })],
        }),
        request,
        now,
      ),
    ).toBe(false);

    const nullScope = {
      ...grant(),
      scope: { type: "unit", unitId: null },
    } as unknown as AuthorizationGrant;
    expect(isAuthorized(principal({ grants: [nullScope] }), request, now)).toBe(
      false,
    );
  });

  it("keeps institution and unit scopes separate", () => {
    const institutionRequest: AuthorizationRequest = {
      permissionCode,
      scope: { type: "institution" },
    };
    expect(
      isAuthorized(
        principal({
          assignments: [
            assignment({
              scope: { type: "institution" },
              unitAssignmentId: null,
              activeUnitAssignmentId: null,
            }),
          ],
          grants: [grant({ scope: { type: "institution" } })],
        }),
        institutionRequest,
        now,
      ),
    ).toBe(true);
    expect(isAuthorized(principal(), institutionRequest, now)).toBe(false);
  });

  it("denies missing unit context and malformed permission codes", () => {
    const missingUnit = {
      permissionCode,
      scope: { type: "unit", unitId: null },
    } as unknown as AuthorizationRequest;
    const wildcardPermission = { ...request, permissionCode: "*" };
    expect(isAuthorized(principal(), missingUnit, now)).toBe(false);
    expect(isAuthorized(principal(), wildcardPermission, now)).toBe(false);
  });

  it.each([
    ["invalid start timestamp", grant({ validFrom: "yesterday" })],
    ["timestamp without timezone", grant({ validFrom: "2026-12-01T00:00:00" })],
    ["impossible calendar date", grant({ validFrom: "2026-02-30T00:00:00Z" })],
    [
      "expiry before start",
      grant({
        validFrom: "2026-12-01T00:00:00Z",
        validUntil: "2026-11-30T00:00:00Z",
      }),
    ],
  ])("denies with %s", (_label, badGrant) => {
    expect(isAuthorized(principal({ grants: [badGrant] }), request, now)).toBe(
      false,
    );
  });

  it("denies an invalid evaluation timestamp", () => {
    expect(isAuthorized(principal(), request, "not-an-instant")).toBe(false);
  });

  it("denies malformed runtime role codes and scopes", () => {
    const badRole = grant({ roleCode: "CHANCELLOR" as RoleCode });
    const badScope = {
      ...grant(),
      scope: { type: "unit", unitId: "" },
    } as AuthorizationGrant;
    expect(isAuthorized(principal({ grants: [badRole] }), request, now)).toBe(
      false,
    );
    expect(isAuthorized(principal({ grants: [badScope] }), request, now)).toBe(
      false,
    );
  });

  it("denies malformed entries in the resolved assignments and grants", () => {
    const malformedGrant = principal({
      grants: [null as unknown as AuthorizationGrant],
    });
    const malformedAssignment = principal({
      assignments: [null as unknown as AuthorizationAssignment],
    });

    expect(isAuthorized(malformedGrant, request, now)).toBe(false);
    expect(isAuthorized(malformedAssignment, request, now)).toBe(false);
  });
});
