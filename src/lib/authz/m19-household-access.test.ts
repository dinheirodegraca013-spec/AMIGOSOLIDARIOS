import { describe, expect, it } from "vitest";
import {
  isAuthorized,
  type ResolvedAuthorizationPrincipal,
} from "./authorization";

const now = "2026-12-14T12:00:00.000Z";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const assignmentId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const permissionCode = "social.assistance.household.read";
const request = {
  permissionCode,
  scope: { type: "unit" as const, unitId },
};

describe("M19 household access boundary", () => {
  it("does not infer access from family relationship or client metadata", () => {
    const familyRelated = {
      serverResolved: true,
      subjectId: "11111111-1111-4111-8111-111111111111",
      accountActive: true,
      assignments: [],
      grants: [],
      householdId: "22222222-2222-4222-8222-222222222222",
      relationship: "caregiver",
      user_metadata: {
        householdId: "22222222-2222-4222-8222-222222222222",
        relationship: "caregiver",
        role: "SOCIAL_ASSISTANCE",
      },
    } as unknown as ResolvedAuthorizationPrincipal;

    expect(isAuthorized(familyRelated, request, now)).toBe(false);
  });

  it("requires an explicit approved role, permission, and exact unit grant", () => {
    const explicitlyAuthorized = {
      serverResolved: true,
      subjectId: "11111111-1111-4111-8111-111111111111",
      accountActive: true,
      assignments: [
        {
          roleCode: "SOCIAL_ASSISTANCE",
          active: true,
          approved: true,
          scope: { type: "unit", unitId },
          unitAssignmentId: assignmentId,
          activeUnitAssignmentId: assignmentId,
          validFrom: "2026-12-01T00:00:00.000Z",
          validUntil: null,
        },
      ],
      grants: [
        {
          roleCode: "SOCIAL_ASSISTANCE",
          permissionCode,
          active: true,
          approved: true,
          scope: { type: "unit", unitId },
          validFrom: "2026-12-01T00:00:00.000Z",
          validUntil: null,
        },
      ],
    } as unknown as ResolvedAuthorizationPrincipal;

    expect(isAuthorized(explicitlyAuthorized, request, now)).toBe(true);
  });
});
