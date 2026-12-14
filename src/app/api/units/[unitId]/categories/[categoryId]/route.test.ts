import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  hasAal2: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthPost: mocks.allowedPost,
    isAllowedAuthPostTransport: mocks.allowedTransport,
  };
});
vi.mock("../../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const PATCH = route?.PATCH ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const categoryId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const userId = "11111111-1111-4111-8111-111111111111";
const routeClient = { from: mocks.from };

function makeQuery(result: unknown) {
  const query: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["select", "eq", "order", "update"])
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

function request(body: unknown) {
  return new NextRequest(
    `${origin}/api/units/${unitId}/categories/${categoryId}`,
    {
      method: "PATCH",
      headers: {
        Host: "127.0.0.1:3000",
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

const context = (unit = unitId, category = categoryId) => ({
  params: Promise.resolve({ unitId: unit, categoryId: category }),
});

beforeEach(() => {
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: userId });
  unitQuery = makeQuery({ data: { id: unitId }, error: null });
  categoryQuery = makeQuery({
    data: { id: categoryId, version: 2 },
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

describe("PATCH candidate category", () => {
  it("requires AAL2 and category management capability", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);
    expect(
      (await PATCH(request({ version: 1, name: "Nova" }), context())).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    mocks.authorize.mockResolvedValue(null);
    expect(
      (await PATCH(request({ version: 1, name: "Nova" }), context())).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("updates only within exact unit scope with optimistic version", async () => {
    const response = await PATCH(
      request({ version: 1, name: "Categoria revisada" }),
      context(),
    );
    expect(response.status).toBe(200);
    expect(mocks.authorize).toHaveBeenCalledWith(routeClient, {
      permissionCode: "config.categories.manage",
      scope: { type: "unit", unitId },
    });
    expect(categoryQuery.eq).toHaveBeenCalledWith("id", categoryId);
    expect(categoryQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(categoryQuery.eq).toHaveBeenCalledWith("version", 1);
    expect(await response.json()).toEqual({
      ok: true,
      id: categoryId,
      version: 2,
    });
  });

  it("returns conflict with the current version when the submitted version is stale", async () => {
    categoryQuery = makeQuery({ data: null, error: null });
    categoryQuery.maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({
        data: { id: categoryId, version: 3 },
        error: null,
      });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : categoryQuery,
    );
    const response = await PATCH(
      request({ version: 1, name: "Categoria revisada" }),
      context(),
    );
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      ok: false,
      conflict: true,
      currentVersion: 3,
    });
  });

  it("maps a database lifecycle rejection to 422 without exposing its detail", async () => {
    categoryQuery = makeQuery({
      data: null,
      error: { code: "23514", message: "private database detail" },
    });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : categoryQuery,
    );
    const response = await PATCH(
      request({ version: 1, status: "active" }),
      context(),
    );
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ ok: false });
  });

  it("rejects extra payload fields and malformed identifiers before authorization", async () => {
    expect(
      (await PATCH(request({ version: 1, name: "Nova", unitId }), context()))
        .status,
    ).toBe(400);
    expect((await PATCH(request({ version: 1 }), context())).status).toBe(400);
    expect(
      (await PATCH(request({ version: 1, name: " " }), context())).status,
    ).toBe(400);
    expect(
      (await PATCH(request({ version: 1, name: "Nova" }), context("invalid")))
        .status,
    ).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
  });
});
