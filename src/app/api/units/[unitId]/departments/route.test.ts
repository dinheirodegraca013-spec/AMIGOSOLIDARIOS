import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  allowRead: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  hasAal2: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("node:crypto", () => ({
  randomUUID: () => "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
}));
vi.mock("../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthSameOriginRead: mocks.allowRead,
    isAllowedAuthPost: mocks.allowedPost,
    isAllowedAuthPostTransport: mocks.allowedTransport,
  };
});
vi.mock("../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

import { PATCH } from "./[departmentId]/route";
import { GET, POST } from "./route";

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const departmentId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const userId = "11111111-1111-4111-8111-111111111111";
const client = { from: mocks.from };
function query(result: unknown) {
  const q: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const key of ["select", "eq", "order", "insert", "update"])
    q[key] = vi.fn(() => q);
  q.maybeSingle = vi.fn().mockResolvedValue(result);
  // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
  q.then = vi.fn((resolve: (value: unknown) => unknown) =>
    Promise.resolve(result).then(resolve),
  );
  return q;
}
let unitQuery: ReturnType<typeof query>;
let deptQuery: ReturnType<typeof query>;
function request(method: "GET" | "POST" | "PATCH", body?: unknown) {
  const headers: Record<string, string> =
    method === "GET"
      ? {
          Host: "127.0.0.1:3000",
          Origin: origin,
          "Sec-Fetch-Site": "same-origin",
        }
      : {
          Host: "127.0.0.1:3000",
          Origin: origin,
          "Content-Type": "application/json",
        };
  return new NextRequest(
    `${origin}/api/units/${unitId}/departments${method === "PATCH" ? `/${departmentId}` : ""}`,
    {
      method,
      headers,
      ...(method === "GET" ? {} : { body: JSON.stringify(body) }),
    },
  );
}
const unitContext = { params: Promise.resolve({ unitId }) };
const departmentContext = { params: Promise.resolve({ unitId, departmentId }) };

beforeEach(() => {
  mocks.allowRead.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: userId });
  unitQuery = query({ data: { id: unitId }, error: null });
  deptQuery = query({
    data: [
      { id: departmentId, name: "Atendimento", status: "active", version: 1 },
    ],
    error: null,
  });
  mocks.from
    .mockReset()
    .mockImplementation((table: string) =>
      table === "units" ? unitQuery : deptQuery,
    );
  mocks.createClient.mockReset().mockReturnValue(client);
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
  vi.stubEnv(
    "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
    "dev-project.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ["sb", "publishable", "abcdefghijklmnopqrstuv", "12345678"].join("_"),
  );
});

describe("department candidate API", () => {
  it("GET checks independent unit-scoped capabilities before data access", async () => {
    mocks.authorize.mockImplementation(async (_client, input) =>
      input.permissionCode === "institution.departments.read"
        ? { serverResolved: true }
        : null,
    );
    const response = await GET(request("GET"), unitContext);
    expect(response.status).toBe(200);
    expect(mocks.authorize).toHaveBeenCalledWith(client, {
      permissionCode: "institution.departments.read",
      scope: { type: "unit", unitId },
    });
    expect(deptQuery.eq).toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toMatchObject({
      ok: true,
      canRead: true,
      canCreate: false,
      canUpdateMetadata: false,
      canUpdateStatus: false,
    });
  });

  it("GET does not read department rows for status managers without read capability", async () => {
    mocks.authorize.mockImplementation(async (_client, input) =>
      input.permissionCode === "institution.departments.status.update"
        ? { serverResolved: true }
        : null,
    );
    const response = await GET(request("GET"), unitContext);
    expect(response.status).toBe(200);
    expect(mocks.from).not.toHaveBeenCalledWith("departments");
    expect(deptQuery.eq).not.toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toMatchObject({
      ok: true,
      canRead: false,
      canCreate: false,
      canUpdateMetadata: false,
      canUpdateStatus: true,
      items: [],
    });
  });

  it("GET reports create-only capability without reading the department catalog", async () => {
    mocks.authorize.mockImplementation(async (_client, input) =>
      input.permissionCode === "institution.departments.create"
        ? { serverResolved: true }
        : null,
    );
    const response = await GET(request("GET"), unitContext);
    expect(response.status).toBe(200);
    expect(mocks.from).not.toHaveBeenCalledWith("departments");
    expect(await response.json()).toMatchObject({
      ok: true,
      canRead: false,
      canCreate: true,
      canUpdateMetadata: false,
      canUpdateStatus: false,
      items: [],
    });
  });

  it("denies before unit or department queries when every capability is absent", async () => {
    mocks.authorize.mockResolvedValue(null);
    expect((await GET(request("GET"), unitContext)).status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("POST accepts only name and requires create capability before unit lookup", async () => {
    deptQuery = query({ data: { id: departmentId, version: 1 }, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : deptQuery,
    );
    const response = await POST(
      request("POST", { name: "Atendimento" }),
      unitContext,
    );
    expect(response.status).toBe(201);
    expect(mocks.authorize).toHaveBeenCalledWith(client, {
      permissionCode: "institution.departments.create",
      scope: { type: "unit", unitId },
    });
    expect(deptQuery.insert).toHaveBeenCalledWith({
      id: departmentId,
      unit_id: unitId,
      name: "Atendimento",
      created_by: userId,
      updated_by: userId,
    });
    expect(await response.json()).toEqual({
      ok: true,
      departmentId,
      version: 1,
    });
    mocks.authorize.mockResolvedValue(null);
    mocks.from.mockClear();
    expect(
      (await POST(request("POST", { name: "Novo" }), unitContext)).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects extra POST fields before creating an auth client", async () => {
    expect(
      (
        await POST(
          request("POST", { name: "A", status: "active" }),
          unitContext,
        )
      ).status,
    ).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("PATCH selects separate metadata and status permissions and uses expected version", async () => {
    deptQuery = query({ data: { id: departmentId, version: 2 }, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : deptQuery,
    );
    const response = await PATCH(
      request("PATCH", { name: "Novo nome", version: 1 }),
      departmentContext,
    );
    expect(response.status).toBe(200);
    expect(mocks.authorize).toHaveBeenCalledWith(client, {
      permissionCode: "institution.departments.metadata.update",
      scope: { type: "unit", unitId },
    });
    expect(deptQuery.update).toHaveBeenCalledWith({
      name: "Novo nome",
      updated_by: userId,
    });
    expect(deptQuery.eq).toHaveBeenCalledWith("version", 1);
    expect(await response.json()).toEqual({
      ok: true,
      departmentId,
      version: 2,
    });
  });

  it("PATCH permits explicit reactivation with the separate status capability", async () => {
    deptQuery = query({ data: { id: departmentId, version: 2 }, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : deptQuery,
    );
    const response = await PATCH(
      request("PATCH", { status: "active", version: 1 }),
      departmentContext,
    );
    expect(response.status).toBe(200);
    expect(mocks.authorize).toHaveBeenCalledWith(client, {
      permissionCode: "institution.departments.status.update",
      scope: { type: "unit", unitId },
    });
    expect(deptQuery.update).toHaveBeenCalledWith({
      status: "active",
      updated_by: userId,
    });
    expect(deptQuery.eq).not.toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toEqual({
      ok: true,
      departmentId,
      version: 2,
    });
    expect(mocks.from).not.toHaveBeenCalledWith("user_department_assignments");
  });

  it("PATCH reports a stale version without returning department data", async () => {
    deptQuery.maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({
        data: { id: departmentId, status: "active", version: 2 },
        error: null,
      });

    const response = await PATCH(
      request("PATCH", { name: "Novo nome", version: 1 }),
      departmentContext,
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      ok: false,
      conflict: true,
      currentVersion: 2,
    });
    expect(deptQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
  });

  it("PATCH returns not found when the department is outside the requested unit", async () => {
    deptQuery.maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: null });

    const response = await PATCH(
      request("PATCH", { name: "Novo nome", version: 1 }),
      departmentContext,
    );

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ ok: false });
    expect(deptQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(deptQuery.eq).toHaveBeenCalledWith("version", 1);
  });

  it("PATCH fails closed before unit data when a requested capability is absent", async () => {
    mocks.authorize.mockResolvedValue(null);
    expect(
      (
        await PATCH(
          request("PATCH", { status: "inactive", version: 1 }),
          departmentContext,
        )
      ).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("PATCH requires AAL2 and rejects unknown payload fields", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);
    expect(
      (
        await PATCH(
          request("PATCH", { name: "A", version: 1 }),
          departmentContext,
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await PATCH(
          request("PATCH", { name: "A", version: 1, unitId }),
          departmentContext,
        )
      ).status,
    ).toBe(400);
    expect(mocks.from).not.toHaveBeenCalled();
  });
});

