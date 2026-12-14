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
const PATCH =
  route?.PATCH ??
  (async (_request: NextRequest, _context: unknown) =>
    new Response(null, { status: 501 }));

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const userId = "11111111-1111-4111-8111-111111111111";
const routeClient = { from: mocks.from };
let unitsQuery: ReturnType<typeof makeQuery>;

function request(body: unknown, id = serviceId, unit = unitId) {
  return new NextRequest(`${origin}/api/units/${unit}/services/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Host: "127.0.0.1:3000",
      Origin: origin,
    },
    body: JSON.stringify(body),
  });
}

function context(id = serviceId, unit = unitId) {
  return { params: Promise.resolve({ unitId: unit, serviceId: id }) };
}

function makeQuery(result: unknown) {
  const query: Record<string, unknown> = {};
  for (const method of ["update", "eq", "select"]) {
    query[method] = vi.fn(() => query);
  }
  query.maybeSingle = vi.fn().mockResolvedValue(result);
  return query as Record<string, unknown> & {
    update: ReturnType<typeof vi.fn>;
    eq: ReturnType<typeof vi.fn>;
    select: ReturnType<typeof vi.fn>;
    maybeSingle: ReturnType<typeof vi.fn>;
  };
}

beforeEach(() => {
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize.mockReset().mockResolvedValue({
    serverResolved: true,
    subjectId: userId,
  });
  mocks.from.mockReset();
  unitsQuery = makeQuery({ data: { id: unitId }, error: null });
  mocks.from.mockImplementation((table: string) =>
    table === "units" ? unitsQuery : makeQuery({ data: null, error: null }),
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

describe("PATCH /api/units/[unitId]/services/[serviceId]", () => {
  it("rejects a missing or invalid optimistic version before authorization", async () => {
    for (const body of [
      { name: "Serviço atualizado" },
      { version: 0, name: "Serviço atualizado" },
      { version: 1.5, name: "Serviço atualizado" },
      { version: 1 },
      { version: 1, id: serviceId, name: "Serviço atualizado" },
      { version: 1, status: "draft" },
    ]) {
      const response = await PATCH(request(body), context());
      expect(response.status).toBe(400);
    }
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies without management permission before any service query", async () => {
    mocks.authorize.mockResolvedValue(null);

    const response = await PATCH(
      request({ version: 1, name: "Serviço atualizado" }),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledWith(routeClient, {
      permissionCode: "config.services.manage",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("updates only allowlisted fields with scoped optimistic concurrency", async () => {
    const query = makeQuery({
      data: { id: serviceId, version: 2 },
      error: null,
    });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitsQuery : query,
    );

    const response = await PATCH(
      request({ version: 1, name: "Serviço atualizado", status: "inactive" }),
      context(serviceId.toUpperCase(), unitId.toUpperCase()),
    );

    expect(response.status).toBe(200);
    expect(query.update).toHaveBeenCalledWith({
      name: "Serviço atualizado",
      status: "inactive",
    });
    expect(query.eq).toHaveBeenCalledWith("id", serviceId);
    expect(query.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(query.eq).toHaveBeenCalledWith("version", 1);
    expect(unitsQuery.eq).toHaveBeenCalledWith("status", "active");
    expect(query.update.mock.calls[0][0]).not.toHaveProperty("version");
    expect(await response.json()).toEqual({
      ok: true,
      serviceId,
      version: 2,
    });
  });

  it("returns a generic validation response when the database rejects reactivation", async () => {
    const query = makeQuery({
      data: null,
      error: {
        code: "23514",
        message: "service reactivation is forbidden",
        details: "sensitive database detail",
      },
    });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitsQuery : query,
    );

    const response = await PATCH(
      request({ version: 1, status: "active" }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ ok: false });
    expect(query.eq).toHaveBeenCalledWith("version", 1);
    expect(response.status).not.toBe(200);
  });

  it("prevents the second editor from overwriting a change made at the same version", async () => {
    const stored = {
      id: serviceId,
      unit_id: unitId,
      name: "Serviço original",
      status: "active",
      version: 7,
    };
    const serviceQueries: ReturnType<typeof makeQuery>[] = [];
    mocks.from.mockImplementation((table: string) => {
      if (table === "units") return unitsQuery;

      const query = makeQuery({ data: null, error: null });
      serviceQueries.push(query);
      query.maybeSingle.mockImplementation(async () => {
        if (query.update.mock.calls.length) {
          const filters = new Map(
            query.eq.mock.calls.map(([column, value]) => [column, value]),
          );
          if (
            filters.get("id") !== stored.id ||
            filters.get("unit_id") !== stored.unit_id ||
            filters.get("version") !== stored.version
          ) {
            return { data: null, error: null };
          }
          Object.assign(stored, query.update.mock.calls[0][0]);
          stored.version += 1;
          return {
            data: { id: stored.id, version: stored.version },
            error: null,
          };
        }
        return {
          data: { id: stored.id, version: stored.version },
          error: null,
        };
      });
      return query;
    });

    // Both editors loaded version 7 before either saved.
    const firstEditor = await PATCH(
      request({ version: 7, name: "Nome do primeiro editor" }),
      context(),
    );
    const secondEditor = await PATCH(
      request({ version: 7, status: "inactive" }),
      context(),
    );

    expect(firstEditor.status).toBe(200);
    expect(await firstEditor.json()).toEqual({
      ok: true,
      serviceId,
      version: 8,
    });
    expect(secondEditor.status).toBe(409);
    expect(await secondEditor.json()).toEqual({
      ok: false,
      conflict: true,
      currentVersion: 8,
    });
    expect(stored).toEqual({
      id: serviceId,
      unit_id: unitId,
      name: "Nome do primeiro editor",
      status: "active",
      version: 8,
    });
    expect(serviceQueries[1].update).toHaveBeenCalledWith({
      status: "inactive",
    });
    expect(serviceQueries[1].eq).toHaveBeenCalledWith("version", 7);
  });

  it("returns not found when no current row exists after a zero-row update", async () => {
    const updateQuery = makeQuery({ data: null, error: null });
    const currentQuery = makeQuery({ data: null, error: null });
    const serviceQueries = [updateQuery, currentQuery];
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitsQuery : serviceQueries.shift(),
    );

    const response = await PATCH(
      request({ version: 1, name: "Serviço atualizado" }),
      context(),
    );

    expect(response.status).toBe(404);
  });

  it("does not mutate services under an inactive unit", async () => {
    unitsQuery = makeQuery({ data: null, error: null });
    const serviceQuery = makeQuery({
      data: { id: serviceId, version: 2 },
      error: null,
    });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitsQuery : serviceQuery,
    );

    const response = await PATCH(
      request({ version: 1, status: "inactive" }),
      context(),
    );

    expect(response.status).toBe(404);
    expect(mocks.from).toHaveBeenCalledTimes(1);
    expect(serviceQuery.update).not.toHaveBeenCalled();
  });
});
