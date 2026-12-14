import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  insert: vi.fn(),
  eq: vi.fn(),
  order: vi.fn(),
  maybeSingle: vi.fn(),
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

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const GET =
  route?.GET ??
  (async (_request: NextRequest, _context: unknown) =>
    new Response(null, { status: 501 }));
const POST =
  route?.POST ??
  (async (_request: NextRequest, _context: unknown) =>
    new Response(null, { status: 501 }));

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const userId = "11111111-1111-4111-8111-111111111111";
const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const departmentId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const rows = [
  { id: serviceId, name: "Serviço ativo", status: "active", version: 1 },
];
const routeClient = { from: mocks.from };

function request(method: "GET" | "POST", body?: unknown, department?: string) {
  return new NextRequest(
    `${origin}/api/units/${unitId}/services${department ? `?departmentId=${department}` : ""}`,
    {
      method,
      headers: {
        Host: "127.0.0.1:3000",
        Origin: origin,
        ...(method === "GET"
          ? { "Sec-Fetch-Site": "same-origin" }
          : { "Content-Type": "application/json" }),
      },
      ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
    },
  );
}

function context(id = unitId) {
  return { params: Promise.resolve({ unitId: id }) };
}

function makeQuery(result: unknown) {
  const query: Record<string, unknown> = {};
  for (const method of ["select", "eq", "order", "insert", "in", "is"]) {
    query[method] = vi.fn(() => query);
  }
  query.maybeSingle = vi.fn().mockResolvedValue(result);
  // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
  query.then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve(result).then(resolve);
  return query as Record<string, unknown> & {
    select: ReturnType<typeof vi.fn>;
    insert: ReturnType<typeof vi.fn>;
    eq: ReturnType<typeof vi.fn>;
    order: ReturnType<typeof vi.fn>;
    maybeSingle: ReturnType<typeof vi.fn>;
  };
}

let unitsQuery: ReturnType<typeof makeQuery>;
let servicesQuery: ReturnType<typeof makeQuery>;
let departmentsQuery: ReturnType<typeof makeQuery>;
let associationsQuery: ReturnType<typeof makeQuery>;

beforeEach(() => {
  mocks.allowRead.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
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
  mocks.authorize.mockReset().mockResolvedValue({
    serverResolved: true,
    subjectId: userId,
  });
  mocks.select.mockReset();
  mocks.insert.mockReset();
  mocks.eq.mockReset();
  mocks.order.mockReset();
  mocks.maybeSingle.mockReset();
  unitsQuery = makeQuery({ data: { id: unitId }, error: null });
  servicesQuery = makeQuery({ data: rows, error: null });
  departmentsQuery = makeQuery({ data: { id: departmentId }, error: null });
  associationsQuery = makeQuery({
    data: [{ service_id: serviceId }],
    error: null,
  });
  mocks.from.mockReset().mockImplementation((table: string) => {
    if (table === "units") return unitsQuery;
    if (table === "departments") return departmentsQuery;
    if (table === "service_departments") return associationsQuery;
    return servicesQuery;
  });
  mocks.createClient.mockReset().mockReturnValue(routeClient);
});

afterEach(() => vi.unstubAllEnvs());

describe("GET /api/units/[unitId]/services", () => {
  it("denies before creating a client when same-origin validation fails", async () => {
    mocks.allowRead.mockReturnValueOnce(false);

    const response = await GET(request("GET"), context());

    expect(response.status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("returns only active services to an explicitly authorized reader", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce(null);

    const response = await GET(request("GET"), context());

    expect(response.status).toBe(200);
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, routeClient, {
      permissionCode: "config.services.read_active",
      scope: { type: "unit", unitId },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, routeClient, {
      permissionCode: "config.services.manage",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).toHaveBeenNthCalledWith(1, "units");
    expect(unitsQuery.eq).toHaveBeenCalledWith("id", unitId);
    expect(unitsQuery.eq).toHaveBeenCalledWith("status", "active");
    expect(mocks.from).toHaveBeenNthCalledWith(2, "services");
    expect(servicesQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(servicesQuery.eq).toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toEqual({
      ok: true,
      canRead: true,
      canManage: false,
      services: rows,
    });
  });

  it("allows an explicit manager to list active and inactive service versions", async () => {
    mocks.authorize
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId });

    const response = await GET(request("GET"), context());

    expect(response.status).toBe(200);
    expect(servicesQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(servicesQuery.eq).not.toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toMatchObject({
      ok: true,
      canRead: false,
      canManage: true,
    });
  });

  it("denies before querying catalog data when neither explicit capability exists", async () => {
    mocks.authorize.mockResolvedValue(null);

    const response = await GET(request("GET"), context());

    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("does not list the catalog for an inactive unit", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce(null);
    unitsQuery = makeQuery({ data: null, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitsQuery : servicesQuery,
    );

    const response = await GET(request("GET"), context());

    expect(response.status).toBe(404);
    expect(mocks.from).toHaveBeenCalledTimes(1);
    expect(servicesQuery.order).not.toHaveBeenCalled();
  });

  it("fails closed when capability resolution throws", async () => {
    mocks.authorize.mockRejectedValue(new Error("resolver unavailable"));

    const response = await GET(request("GET"), context());

    expect(response.status).toBe(503);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("filters active services through an active association in the exact unit and department", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce(null);

    const response = await GET(
      request("GET", undefined, departmentId),
      context(),
    );

    expect(response.status).toBe(200);
    expect(departmentsQuery.eq).toHaveBeenCalledWith("id", departmentId);
    expect(departmentsQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(departmentsQuery.eq).toHaveBeenCalledWith("status", "active");
    expect(associationsQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(associationsQuery.eq).toHaveBeenCalledWith(
      "department_id",
      departmentId,
    );
    expect(associationsQuery.is).toHaveBeenCalledWith("ended_at", null);
    expect(servicesQuery.in).toHaveBeenCalledWith("id", [serviceId]);
    expect(servicesQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(servicesQuery.eq).toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toEqual({
      ok: true,
      canRead: true,
      canManage: false,
      services: rows,
    });
  });

  it("returns an empty service list when no active association exists", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce(null);
    associationsQuery = makeQuery({ data: [], error: null });
    mocks.from.mockImplementation((table: string) => {
      if (table === "units") return unitsQuery;
      if (table === "departments") return departmentsQuery;
      if (table === "service_departments") return associationsQuery;
      return servicesQuery;
    });

    const response = await GET(
      request("GET", undefined, departmentId),
      context(),
    );

    expect(response.status).toBe(200);
    expect(servicesQuery.order).not.toHaveBeenCalled();
    expect(await response.json()).toMatchObject({ ok: true, services: [] });
  });

  it("requires read_active specifically for a department filtered catalog", async () => {
    mocks.authorize
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId });

    const response = await GET(
      request("GET", undefined, departmentId),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects malformed or repeated department filter parameters before authorization", async () => {
    for (const filter of [
      "not-a-uuid",
      `${departmentId}&departmentId=${departmentId}`,
    ]) {
      const response = await GET(
        new NextRequest(
          `${origin}/api/units/${unitId}/services?departmentId=${filter}`,
          {
            headers: {
              Host: "127.0.0.1:3000",
              Origin: origin,
              "Sec-Fetch-Site": "same-origin",
            },
          },
        ),
        context(),
      );
      expect(response.status).toBe(400);
    }
    expect(mocks.authorize).not.toHaveBeenCalled();
  });
});

describe("POST /api/units/[unitId]/services", () => {
  it("creates a service only with AAL2, explicit manage permission, and an active unit", async () => {
    servicesQuery = makeQuery({
      data: { id: serviceId },
      error: null,
    });
    mocks.insert.mockImplementation(() => servicesQuery);

    const response = await POST(
      request("POST", { name: "Serviço sintético", status: "active" }),
      context(),
    );

    expect(response.status).toBe(201);
    expect(mocks.authorize).toHaveBeenCalledWith(routeClient, {
      permissionCode: "config.services.manage",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).toHaveBeenNthCalledWith(1, "units");
    expect(mocks.from).toHaveBeenNthCalledWith(2, "services");
    expect(servicesQuery.insert).toHaveBeenCalledWith({
      id: serviceId,
      unit_id: unitId,
      name: "Serviço sintético",
      status: "active",
    });
    expect(await response.json()).toEqual({
      ok: true,
      serviceId,
    });
  });

  it("rejects a status default, unknown fields, or whitespace-only names before authorization", async () => {
    for (const body of [
      { name: "Serviço" },
      { name: "Serviço", status: "active", unitId },
      { name: "   ", status: "active" },
      { name: "Serviço", status: "draft" },
    ]) {
      const response = await POST(request("POST", body), context());
      expect(response.status).toBe(400);
    }
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies before querying units when the explicit management capability is absent", async () => {
    mocks.authorize.mockResolvedValue(null);

    const response = await POST(
      request("POST", { name: "Serviço sintético", status: "active" }),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("does not write to an inactive unit", async () => {
    unitsQuery = makeQuery({ data: null, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitsQuery : servicesQuery,
    );

    const response = await POST(
      request("POST", { name: "Serviço sintético", status: "active" }),
      context(),
    );

    expect(response.status).toBe(404);
    expect(servicesQuery.insert).not.toHaveBeenCalled();
  });

  it("does not claim success if no canonical service ID is returned", async () => {
    servicesQuery = makeQuery({ data: null, error: null });
    mocks.insert.mockImplementation(() => servicesQuery);

    const response = await POST(
      request("POST", { name: "Serviço sintético", status: "active" }),
      context(),
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
  });
});
