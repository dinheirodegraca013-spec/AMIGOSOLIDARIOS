import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
const GET = route?.GET ?? (async () => new Response(null, { status: 501 }));
const POST = route?.POST ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const categoryId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const userId = "11111111-1111-4111-8111-111111111111";
const routeClient = { from: mocks.from };

function makeQuery(result: unknown) {
  const query: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["select", "eq", "order", "insert", "update"])
    query[method] = vi.fn(() => query);
  query.maybeSingle = vi.fn().mockResolvedValue(result);
  // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
  query.then = vi.fn((resolve: (value: unknown) => unknown) =>
    Promise.resolve(result).then(resolve),
  );
  return query;
}
let unitQuery: ReturnType<typeof makeQuery>;
let categoryQuery: ReturnType<typeof makeQuery>;

function request(method: "GET" | "POST", body?: unknown) {
  return new NextRequest(`${origin}/api/units/${unitId}/categories`, {
    method,
    headers: {
      Host: "127.0.0.1:3000",
      ...(method === "GET"
        ? { Origin: origin, "Sec-Fetch-Site": "same-origin" }
        : { Origin: origin, "Content-Type": "application/json" }),
    },
    ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
  });
}

const context = (id = unitId) => ({ params: Promise.resolve({ unitId: id }) });

beforeEach(() => {
  mocks.allowRead.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: userId });
  unitQuery = makeQuery({ data: { id: unitId }, error: null });
  categoryQuery = makeQuery({
    data: [{ id: categoryId, name: "Categoria", status: "active", version: 1 }],
    error: null,
  });
  mocks.from
    .mockReset()
    .mockImplementation((table: string) =>
      table === "units" ? unitQuery : categoryQuery,
    );
  mocks.createClient.mockReset().mockReturnValue(routeClient);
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
afterEach(() => vi.unstubAllEnvs());

describe("GET candidate categories", () => {
  it("requires same-origin validation and AAL2", async () => {
    mocks.allowRead.mockReturnValueOnce(false);
    expect((await GET(request("GET"), context())).status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    mocks.hasAal2.mockResolvedValueOnce(false);
    expect((await GET(request("GET"), context())).status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("uses exact unit capabilities and limits read_active to active rows", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce(null);
    const response = await GET(request("GET"), context());
    expect(response.status).toBe(200);
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, routeClient, {
      permissionCode: "config.categories.read_active",
      scope: { type: "unit", unitId },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, routeClient, {
      permissionCode: "config.categories.manage",
      scope: { type: "unit", unitId },
    });
    expect(categoryQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(categoryQuery.eq).toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toMatchObject({
      ok: true,
      canRead: true,
      canManage: false,
      items: [{ id: categoryId, status: "active" }],
    });
  });

  it("allows manage to inspect inactive rows, but returns no data without either capability", async () => {
    mocks.authorize
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId });
    expect((await GET(request("GET"), context())).status).toBe(200);
    expect(categoryQuery.eq).not.toHaveBeenCalledWith("status", "active");
    mocks.authorize.mockResolvedValue(null);
    mocks.from.mockClear();
    expect((await GET(request("GET"), context())).status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("fails closed when the catalog contains a malformed row", async () => {
    categoryQuery = makeQuery({
      data: [
        {
          id: categoryId,
          name: "Categoria sintética",
          status: "active",
          version: 0,
        },
      ],
      error: null,
    });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : categoryQuery,
    );

    const response = await GET(request("GET"), context());
    const body = await response.json();
    expect(response.status).toBe(503);
    expect(body).toEqual({ ok: false });
    expect(JSON.stringify(body)).not.toContain("Categoria sintética");
  });
});

describe("POST candidate categories", () => {
  it("creates an active category only after explicit management authorization", async () => {
    categoryQuery = makeQuery({
      data: { id: categoryId, version: 1 },
      error: null,
    });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : categoryQuery,
    );
    const response = await POST(
      request("POST", { name: "Categoria", status: "active" }),
      context(),
    );
    expect(response.status).toBe(201);
    expect(mocks.authorize).toHaveBeenCalledWith(routeClient, {
      permissionCode: "config.categories.manage",
      scope: { type: "unit", unitId },
    });
    expect(categoryQuery.insert).toHaveBeenCalledWith({
      unit_id: unitId,
      name: "Categoria",
      status: "active",
    });
    expect(await response.json()).toEqual({
      ok: true,
      id: categoryId,
      version: 1,
    });
  });

  it("rejects malformed, extra-field, unsafe-origin and unauthorized requests before insertion", async () => {
    for (const body of [
      { name: "Categoria" },
      { name: "Categoria", status: "active", unitId },
      { name: " ", status: "active" },
      { name: " Categoria", status: "active" },
      { name: "Categoria ", status: "active" },
      { name: "Categoria", status: "disabled" },
      { name: "Categoria", status: null },
    ]) {
      expect((await POST(request("POST", body), context())).status).toBe(400);
    }
    mocks.allowedPost.mockReturnValueOnce(false);
    expect(
      (
        await POST(
          request("POST", { name: "Categoria", status: "active" }),
          context(),
        )
      ).status,
    ).toBe(403);
    mocks.authorize.mockResolvedValue(null);
    expect(
      (
        await POST(
          request("POST", { name: "Categoria", status: "active" }),
          context(),
        )
      ).status,
    ).toBe(403);
    expect(categoryQuery.insert).not.toHaveBeenCalled();
  });
});
