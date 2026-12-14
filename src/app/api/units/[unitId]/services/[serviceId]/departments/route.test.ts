import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
  allowRead: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  hasAal2: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../../../../lib/auth/http", async (original) => {
  const actual =
    await original<typeof import("../../../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthSameOriginRead: mocks.allowRead,
    isAllowedAuthPost: mocks.allowedPost,
    isAllowedAuthPostTransport: mocks.allowedTransport,
  };
});
vi.mock("../../../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const GET = route?.GET ?? (async () => new Response(null, { status: 501 }));
const POST = route?.POST ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const deptId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const assocId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const client = { from: mocks.from, rpc: mocks.rpc };

function getRequest() {
  return new NextRequest(
    `${origin}/api/units/${unitId}/services/${serviceId}/departments`,
    {
      headers: {
        Host: "127.0.0.1:3000",
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
      },
    },
  );
}
function postRequest(body: unknown) {
  return new NextRequest(
    `${origin}/api/units/${unitId}/services/${serviceId}/departments`,
    {
      method: "POST",
      headers: {
        Host: "127.0.0.1:3000",
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}
function context() {
  return { params: Promise.resolve({ unitId, serviceId }) };
}

beforeEach(() => {
  mocks.allowRead.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize
    .mockReset()
    .mockImplementation(
      async (_client: unknown, args: { permissionCode: string }) =>
        args.permissionCode === "config.services.read_active"
          ? { subjectId: "11111111-1111-4111-8111-111111111111" }
          : null,
    );
  mocks.createClient.mockReset().mockReturnValue(client);
  mocks.from.mockReset();
  mocks.rpc.mockReset().mockResolvedValue({
    data: {
      departments: [{ id: deptId, name: "Assistência" }],
      associations: [
        {
          id: assocId,
          department_id: deptId,
          assigned_at: "2026-12-13T00:00:00Z",
          version: 1,
        },
      ],
    },
    error: null,
  });
});

describe("service department associations API", () => {
  it("lists only the active unit and service scope with explicit independent capability", async () => {
    const response = await GET(getRequest(), context());
    expect(response.status).toBe(200);
    expect(mocks.authorize).toHaveBeenCalledWith(client, {
      permissionCode: "config.services.departments.manage",
      scope: { type: "unit", unitId },
    });
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_service_department_catalog", {
      p_unit_id: unitId,
      p_service_id: serviceId,
      p_include_inactive: false,
    });
    expect(mocks.from).not.toHaveBeenCalled();
    const body = await response.json();
    expect(body).toMatchObject({
      ok: true,
      canRead: true,
      canManageDepartments: false,
      associations: [{ id: assocId, department_id: deptId, version: 1 }],
    });
  });

  it("fails closed when the scoped catalog RPC is unavailable", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { code: "42501" } });
    const response = await GET(getRequest(), context());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("requires AAL2 before resolving permissions or accessing the catalog", async () => {
    mocks.hasAal2.mockResolvedValue(false);
    const response = await GET(getRequest(), context());
    expect(response.status).toBe(403);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("requires AAL2 before resolving the write permission", async () => {
    mocks.hasAal2.mockResolvedValue(false);
    const response = await POST(
      postRequest({ departmentId: deptId }),
      context(),
    );
    expect(response.status).toBe(403);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("fails closed before unit or catalog reads when the explicit write capability is absent", async () => {
    mocks.authorize.mockResolvedValue(null);
    const response = await POST(
      postRequest({ departmentId: deptId }),
      context(),
    );
    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("assigns through the scoped RPC and returns the database-generated ID", async () => {
    mocks.authorize.mockResolvedValue({
      subjectId: "11111111-1111-4111-8111-111111111111",
    });
    mocks.rpc.mockResolvedValue({ data: assocId, error: null });

    const response = await POST(
      postRequest({ departmentId: deptId }),
      context(),
    );

    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(client, {
      permissionCode: "config.services.departments.manage",
      scope: { type: "unit", unitId },
    });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith(
      "sigs_service_department_assign",
      { p_unit_id: unitId, p_service_id: serviceId, p_department_id: deptId },
    );
    expect(mocks.from).not.toHaveBeenCalled();
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true, associationId: assocId });
  });

  it.each([
    { code: "23505", status: 409 },
    { code: "P0002", status: 404 },
    { code: "42501", status: 503 },
  ])(
    "returns $status for assignment RPC error $code",
    async ({ code, status }) => {
      mocks.authorize.mockResolvedValue({
        subjectId: "11111111-1111-4111-8111-111111111111",
      });
      mocks.rpc.mockResolvedValue({ data: null, error: { code } });

      const response = await POST(
        postRequest({ departmentId: deptId }),
        context(),
      );

      expect(mocks.rpc).toHaveBeenCalledOnce();
      expect(mocks.from).not.toHaveBeenCalled();
      expect(response.status).toBe(status);
      expect(await response.json()).toEqual({ ok: false });
    },
  );

  it("rejects extra creation fields before authorization", async () => {
    const response = await POST(
      postRequest({ departmentId: deptId, unitId }),
      context(),
    );
    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
  });
});
