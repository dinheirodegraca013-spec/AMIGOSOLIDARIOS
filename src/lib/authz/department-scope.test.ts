import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  getUser: vi.fn(),
  tables: {} as Record<string, { data: unknown; error: unknown }>,
}));

vi.mock("server-only", () => ({}));
vi.mock("../supabase/server", () => ({
  createSupabaseServerActionClient: mocks.createClient,
}));

import {
  isCurrentUserInDepartment,
  isUserInDepartmentWithClient,
} from "./department-scope";

const userId = "11111111-1111-4111-8111-111111111111";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const departmentId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const unitAssignmentId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

function queryResult(table: string) {
  const result = mocks.tables[table] ?? { data: [], error: null };
  const query = {
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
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

function setValidRows() {
  mocks.tables = {
    user_department_assignments: {
      data: [
        {
          auth_user_id: userId,
          unit_id: unitId,
          department_id: departmentId,
          unit_assignment_id: unitAssignmentId,
          valid_from: "2026-12-01T00:00:00.000Z",
          valid_until: null,
        },
      ],
      error: null,
    },
    user_unit_assignments: {
      data: [
        {
          assignment_id: unitAssignmentId,
          auth_user_id: userId,
          unit_id: unitId,
          ended_at: null,
        },
      ],
      error: null,
    },
    units: { data: [{ id: unitId, status: "active" }], error: null },
    departments: {
      data: [{ id: departmentId, unit_id: unitId, status: "active" }],
      error: null,
    },
  };
}

function makeClient() {
  return {
    auth: { getUser: mocks.getUser },
    from: (table: string) => queryResult(table),
  } as unknown as Parameters<typeof isUserInDepartmentWithClient>[0];
}

describe("department scope", () => {
  beforeEach(() => {
    vi.setSystemTime(new Date("2026-12-13T20:00:00.000Z"));
    mocks.getUser.mockReset().mockResolvedValue({
      data: { user: { id: userId } },
      error: null,
    });
    mocks.createClient.mockReset().mockImplementation(async () => makeClient());
    setValidRows();
  });

  it("accepts exact active department membership tied to the active unit period", async () => {
    expect(
      await isUserInDepartmentWithClient(makeClient(), unitId, departmentId),
    ).toBe(true);
  });

  it("denies missing identity, malformed identifiers, and query errors", async () => {
    mocks.getUser.mockResolvedValueOnce({ data: { user: null }, error: null });
    expect(
      await isUserInDepartmentWithClient(makeClient(), unitId, departmentId),
    ).toBe(false);
    expect(
      await isUserInDepartmentWithClient(makeClient(), "bad-id", departmentId),
    ).toBe(false);

    mocks.tables.user_department_assignments = {
      data: null,
      error: new Error("unavailable"),
    };
    expect(
      await isUserInDepartmentWithClient(makeClient(), unitId, departmentId),
    ).toBe(false);
  });

  it("denies expired, future, malformed, or ambiguous department assignments", async () => {
    const base = (mocks.tables.user_department_assignments.data as object[])[0];
    for (const row of [
      { ...base, valid_from: "2026-12-14T00:00:00.000Z" },
      { ...base, valid_until: "2026-12-13T19:59:59.000Z" },
      { ...base, valid_from: "invalid" },
      { ...base, valid_from: "2026-02-30T12:00:00.000Z" },
      [base, base],
    ]) {
      mocks.tables.user_department_assignments = {
        data: Array.isArray(row) ? row : [row],
        error: null,
      };
      expect(
        await isUserInDepartmentWithClient(makeClient(), unitId, departmentId),
      ).toBe(false);
    }
  });

  it("denies an ended or different unit assignment period", async () => {
    for (const row of [
      {
        assignment_id: unitAssignmentId,
        auth_user_id: userId,
        unit_id: unitId,
        ended_at: "2026-12-10T00:00:00.000Z",
      },
      {
        assignment_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        auth_user_id: userId,
        unit_id: unitId,
        ended_at: null,
      },
    ]) {
      mocks.tables.user_unit_assignments = { data: [row], error: null };
      expect(
        await isUserInDepartmentWithClient(makeClient(), unitId, departmentId),
      ).toBe(false);
      setValidRows();
    }
  });

  it("requires active unit and department in the same unit", async () => {
    mocks.tables.units = {
      data: [{ id: unitId, status: "inactive" }],
      error: null,
    };
    expect(
      await isUserInDepartmentWithClient(makeClient(), unitId, departmentId),
    ).toBe(false);
    setValidRows();
    mocks.tables.departments = {
      data: [
        {
          id: departmentId,
          unit_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          status: "active",
        },
      ],
      error: null,
    };
    expect(
      await isUserInDepartmentWithClient(makeClient(), unitId, departmentId),
    ).toBe(false);
  });

  it("does not infer membership in another unit from the active unit assignment", async () => {
    const otherUnitId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

    expect(
      await isUserInDepartmentWithClient(
        makeClient(),
        otherUnitId,
        departmentId,
      ),
    ).toBe(false);
  });

  it("uses the scoped server client in its convenience wrapper", async () => {
    expect(await isCurrentUserInDepartment(unitId, departmentId)).toBe(true);
    expect(mocks.createClient).toHaveBeenCalledOnce();
  });
});
