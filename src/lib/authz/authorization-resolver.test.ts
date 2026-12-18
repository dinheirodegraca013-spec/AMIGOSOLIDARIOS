import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthorizationRequest } from "./authorization";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  tables: {} as Record<string, { data: unknown; error: unknown }>,
  getUser: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../supabase/server", () => ({
  createSupabaseServerActionClient: mocks.createClient,
}));

import {
  isCurrentUserAuthorized,
  resolveCurrentUserAuthorizationWithClient,
} from "./authorization-resolver";

const userId = "11111111-1111-4111-8111-111111111111";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const membershipId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const request: AuthorizationRequest = {
  permissionCode: "beneficiary.admin_timeline.read",
  scope: { type: "unit", unitId },
};

function queryResult(table: string) {
  const result = mocks.tables[table] ?? { data: [], error: null };
  const query = {
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    in: vi.fn(() => query),
    lte: vi.fn(() => query),
    or: vi.fn(() => query),
    is: vi.fn(() => query),
    // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
    then: (
      resolve: (value: unknown) => unknown,
      reject?: (reason: unknown) => unknown,
    ) => Promise.resolve(result).then(resolve, reject),
  };
  return query;
}

function makeUserRole(overrides: Record<string, unknown> = {}) {
  return {
    id: "22222222-2222-4222-8222-222222222222",
    auth_user_id: userId,
    role_code: "MANAGER",
    scope_type: "unit",
    unit_id: unitId,
    unit_assignment_id: membershipId,
    is_approved: true,
    approved_at: "2026-12-01T00:00:00.000Z",
    approved_by: userId,
    valid_from: "2026-12-01T00:00:00.000Z",
    valid_until: null,
    ...overrides,
  };
}

function makeRolePermission(overrides: Record<string, unknown> = {}) {
  return {
    role_code: "MANAGER",
    permission_code: request.permissionCode,
    scope_type: "unit",
    unit_id: unitId,
    is_approved: true,
    approved_at: "2026-12-01T00:00:00.000Z",
    approved_by: userId,
    ...overrides,
  };
}

function setData(data: Record<string, unknown>) {
  mocks.tables = Object.fromEntries(
    Object.entries(data).map(([table, rows]) => [
      table,
      { data: rows, error: null },
    ]),
  );
}

function makeClient() {
  return {
    auth: { getUser: mocks.getUser },
    from: (table: string) => queryResult(table),
  } as unknown as Parameters<
    typeof resolveCurrentUserAuthorizationWithClient
  >[0];
}

describe("isCurrentUserAuthorized", () => {
  beforeEach(() => {
    vi.setSystemTime(new Date("2026-12-13T20:00:00.000Z"));
    mocks.getUser.mockReset().mockResolvedValue({
      data: {
        user: {
          id: userId,
          banned_until: null,
          user_metadata: { role: "SUPER_ADMIN" },
        },
      },
      error: null,
    });
    mocks.tables = {};
    mocks.createClient.mockReset().mockResolvedValue({
      auth: { getUser: mocks.getUser },
      from: (table: string) => queryResult(table),
    });
  });

  it("resolves explicit approved records and the exact active membership period", async () => {
    setData({
      user_roles: [makeUserRole()],
      role_permissions: [makeRolePermission()],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    });

    expect(await isCurrentUserAuthorized(request)).toBe(true);
  });

  it("resolves against the caller's route client without creating another client", async () => {
    setData({
      user_roles: [makeUserRole()],
      role_permissions: [makeRolePermission()],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    });
    mocks.createClient.mockClear();

    const principal = await resolveCurrentUserAuthorizationWithClient(
      makeClient(),
      request,
    );

    expect(principal?.subjectId).toBe(userId);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("does not use role claims from user metadata", async () => {
    expect(await isCurrentUserAuthorized(request)).toBe(false);
  });

  it("denies when getUser fails or returns no user", async () => {
    mocks.getUser.mockResolvedValueOnce({ data: { user: null }, error: null });
    expect(await isCurrentUserAuthorized(request)).toBe(false);
    mocks.getUser.mockResolvedValueOnce({
      data: { user: { id: userId } },
      error: new Error("auth"),
    });
    expect(await isCurrentUserAuthorized(request)).toBe(false);
  });

  it("denies errors from each authorization table query", async () => {
    for (const table of [
      "user_roles",
      "role_permissions",
      "user_unit_assignments",
    ]) {
      setData({
        user_roles: [makeUserRole()],
        role_permissions: [makeRolePermission()],
        user_unit_assignments: [
          {
            assignment_id: membershipId,
            auth_user_id: userId,
            unit_id: unitId,
            ended_at: null,
          },
        ],
      });
      mocks.tables[table] = {
        data: null,
        error: new Error("schema or grants unavailable"),
      };
      expect(await isCurrentUserAuthorized(request)).toBe(false);
    }
  });

  it("denies a previous membership period after readmission", async () => {
    setData({
      user_roles: [makeUserRole({ unit_assignment_id: membershipId })],
      role_permissions: [makeRolePermission()],
      user_unit_assignments: [
        {
          assignment_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    });
    expect(await isCurrentUserAuthorized(request)).toBe(false);
  });

  it.each([
    {
      label: "role assigned to another unit",
      user_roles: [
        makeUserRole({ unit_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" }),
      ],
      role_permissions: [makeRolePermission()],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    },
    {
      label: "permission granted for another unit",
      user_roles: [makeUserRole()],
      role_permissions: [
        makeRolePermission({ unit_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" }),
      ],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    },
    {
      label: "active membership from another unit",
      user_roles: [makeUserRole()],
      role_permissions: [makeRolePermission()],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          ended_at: null,
        },
      ],
    },
  ])("denies a unit-scoped authorization with $label", async (rows) => {
    setData(rows);
    expect(await isCurrentUserAuthorized(request)).toBe(false);
  });

  it("denies malformed and unapproved role or permission rows", async () => {
    setData({ user_roles: [makeUserRole({ is_approved: false })] });
    expect(await isCurrentUserAuthorized(request)).toBe(false);

    setData({
      user_roles: [makeUserRole()],
      role_permissions: [makeRolePermission({ approved_at: null })],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    });
    expect(await isCurrentUserAuthorized(request)).toBe(false);
  });

  it("denies approved roles with incomplete approval metadata", async () => {
    setData({
      user_roles: [makeUserRole({ approved_at: null })],
      role_permissions: [makeRolePermission()],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    });
    expect(await isCurrentUserAuthorized(request)).toBe(false);

    setData({
      user_roles: [makeUserRole({ approved_by: "not-a-uuid" })],
      role_permissions: [makeRolePermission()],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    });
    expect(await isCurrentUserAuthorized(request)).toBe(false);
  });

  it("denies approved permissions with incomplete approval metadata", async () => {
    const sharedData = {
      user_roles: [makeUserRole()],
      user_unit_assignments: [
        {
          assignment_id: membershipId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
    };
    setData({
      ...sharedData,
      role_permissions: [makeRolePermission({ approved_at: null })],
    });
    expect(await isCurrentUserAuthorized(request)).toBe(false);

    setData({
      ...sharedData,
      role_permissions: [makeRolePermission({ approved_by: null })],
    });
    expect(await isCurrentUserAuthorized(request)).toBe(false);
  });

  it("denies invalid requests and invalid user identifiers", async () => {
    expect(
      await isCurrentUserAuthorized({
        permissionCode: "*",
        scope: { type: "unit", unitId },
      }),
    ).toBe(false);
    mocks.getUser.mockResolvedValueOnce({
      data: { user: { id: "not-a-uuid" } },
      error: null,
    });
    expect(await isCurrentUserAuthorized(request)).toBe(false);
  });
});
