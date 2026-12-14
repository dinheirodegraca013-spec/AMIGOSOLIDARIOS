import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  aal2: vi.fn(),
  sameOrigin: vi.fn(),
  inDepartment: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../../lib/auth/http")>();
  return { ...actual, isAllowedAuthSameOriginRead: mocks.sameOrigin };
});
vi.mock("../../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.aal2,
}));
vi.mock("../../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../../lib/authz/department-scope", () => ({
  isUserInDepartmentWithClient: mocks.inDepartment,
}));
vi.mock("../../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

import { GET } from "./route";

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const userId = "11111111-1111-4111-8111-111111111111";
const departmentId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const client = { auth: { getUser: vi.fn() }, from: mocks.from };
const request = () =>
  new NextRequest(`${origin}/api/units/${unitId}/queue/departments`, {
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
    },
  });

beforeEach(() => {
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: userId });
  mocks.createClient.mockReset().mockReturnValue(client);
  mocks.from.mockReset();
  mocks.aal2.mockReset().mockResolvedValue(true);
  mocks.sameOrigin.mockReset().mockReturnValue(true);
  mocks.inDepartment.mockReset().mockResolvedValue(true);
  client.auth.getUser
    .mockReset()
    .mockResolvedValue({ data: { user: { id: userId } }, error: null });
});

describe("GET /api/units/[unitId]/queue/departments", () => {
  it("requires read and identity permissions before reading department assignments", async () => {
    mocks.authorize.mockResolvedValueOnce(null);
    const response = await GET(request(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(client.auth.getUser).not.toHaveBeenCalled();
  });

  it("rejects query parameters instead of accepting an ambiguous scope", async () => {
    const req = new NextRequest(
      `${origin}/api/units/${unitId}/queue/departments?unitId=${unitId}`,
      {
        headers: {
          Host: "127.0.0.1:3000",
          Origin: origin,
          "Sec-Fetch-Site": "same-origin",
        },
      },
    );
    const response = await GET(req, { params: Promise.resolve({ unitId }) });
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("returns only active departments confirmed by the exact membership helper", async () => {
    const assignments = [
      {
        auth_user_id: userId,
        unit_id: unitId,
        department_id: departmentId,
        unit_assignment_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        valid_from: "2026-01-01T00:00:00Z",
        valid_until: null,
      },
    ];
    const departments = [
      {
        id: departmentId,
        name: "Recepção",
        created_at: "should not be returned",
      },
    ];
    mocks.from.mockImplementation((table: string) => {
      const result =
        table === "user_department_assignments" ? assignments : departments;
      const query: Record<string, unknown> = {};
      for (const method of ["select", "eq", "lte", "or", "in", "order"])
        query[method] = vi.fn(() => query);
      // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
      query.then = (resolve: (value: unknown) => unknown) =>
        Promise.resolve({ data: result, error: null }).then(resolve);
      return query;
    });
    const response = await GET(request(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      departments: [{ id: departmentId, name: "Recepção" }],
    });
    expect(mocks.inDepartment).toHaveBeenCalledWith(
      client,
      unitId,
      departmentId,
    );
  });
});
