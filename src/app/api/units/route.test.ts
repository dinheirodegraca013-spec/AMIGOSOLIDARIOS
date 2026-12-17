import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  hasAal2: vi.fn(),
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  order: vi.fn(),
  allowRead: vi.fn(),
  allowPost: vi.fn(),
  allowPostTransport: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  insert: vi.fn(),
  single: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../lib/auth/http")>();
  return {
    ...actual,
    authResponse: (status: number, body: unknown, source?: Response) => {
      const response = Response.json(body, { status });
      source?.headers.forEach((value, name) => {
        response.headers.set(name, value);
      });
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    },
    isAllowedAuthSameOriginRead: mocks.allowRead,
    isAllowedAuthPost: mocks.allowPost,
    isAllowedAuthPostTransport: mocks.allowPostTransport,
  };
});
vi.mock("../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const GET =
  route?.GET ??
  (async (_request: NextRequest) => new Response(null, { status: 501 }));
const POST =
  route?.POST ??
  (async (_request: NextRequest) => new Response(null, { status: 501 }));

const origin = "http://127.0.0.1:3000";
const userId = "11111111-1111-4111-8111-111111111111";
const organizationId = "22222222-2222-4222-8222-222222222222";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const routeClient = { from: mocks.from };
const query = {
  select: mocks.select,
  order: mocks.order,
  eq: mocks.eq,
  maybeSingle: mocks.maybeSingle,
  insert: mocks.insert,
  single: mocks.single,
};

function request() {
  return new NextRequest(`${origin}/api/units`, {
    method: "GET",
    headers: { Host: "127.0.0.1:3000" },
  });
}

function queryRequest(search: string) {
  return new NextRequest(`${origin}/api/units?${search}`, {
    method: "GET",
    headers: { Host: "127.0.0.1:3000" },
  });
}

function postRequest(
  body: string,
  requestOrigin = origin,
  contentType = "application/json",
) {
  return new NextRequest(`${origin}/api/units`, {
    method: "POST",
    headers: {
      Host: "127.0.0.1:3000",
      Origin: requestOrigin,
      "Sec-Fetch-Site": "same-origin",
      "Content-Type": contentType,
    },
    body,
  });
}

beforeEach(() => {
  mocks.allowRead.mockReset().mockReturnValue(true);
  mocks.allowPost.mockReset().mockReturnValue(true);
  mocks.allowPostTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize.mockReset().mockResolvedValue({
    serverResolved: true,
    subjectId: userId,
  });
  mocks.order.mockReset().mockImplementation(() => query);
  mocks.select.mockReset().mockImplementation(() => query);
  mocks.eq.mockReset().mockImplementation(() => query);
  mocks.maybeSingle.mockReset().mockResolvedValue({
    data: { id: organizationId },
    error: null,
  });
  mocks.insert.mockReset().mockImplementation(() => query);
  mocks.single.mockReset().mockResolvedValue({
    data: { id: unitId },
    error: null,
  });
  mocks.from.mockReset().mockReturnValue(query);
  mocks.createClient.mockReset().mockReturnValue(routeClient);
});

afterEach(() => vi.unstubAllEnvs());

describe("GET /api/units", () => {
  it("rejects a request that fails the same-origin browser guard", async () => {
    mocks.allowRead.mockReturnValueOnce(false);

    const response = await GET(request());

    expect(response.status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects unsupported query parameters before authentication or lookup", async () => {
    const response = await GET(queryRequest("status=active&status=inactive"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies without querying unit metadata when capability is absent", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await GET(request());

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "institution.units.metadata.read",
      scope: { type: "institution" },
    });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.select).not.toHaveBeenCalled();
  });

  it("denies an AAL1 session before RBAC or unit queries", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);

    const response = await GET(request());

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("returns only the approved metadata fields in deterministic order", async () => {
    mocks.order
      .mockImplementationOnce(() => query)
      .mockImplementationOnce(() => ({
        data: [
          {
            id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            name: "Unidade A",
            code: null,
            status: "active",
            secret: "must not be returned",
          },
        ],
        error: null,
      }));

    const response = await GET(request());

    expect(response.status).toBe(200);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, routeClient, {
      permissionCode: "institution.units.metadata.read",
      scope: { type: "institution" },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, routeClient, {
      permissionCode: "institution.units.metadata.create",
      scope: { type: "institution" },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(3, routeClient, {
      permissionCode: "institution.units.metadata.update",
      scope: { type: "institution" },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(4, routeClient, {
      permissionCode: "institution.units.status.update",
      scope: { type: "institution" },
    });
    expect(await response.json()).toEqual({
      ok: true,
      canCreate: true,
      canUpdate: true,
      canUpdateStatus: true,
      units: [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          name: "Unidade A",
          code: null,
          status: "active",
        },
      ],
    });
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith("units");
    expect(mocks.select).toHaveBeenCalledExactlyOnceWith("id,name,code,status");
    expect(mocks.order).toHaveBeenCalledTimes(2);
    expect(mocks.order).toHaveBeenNthCalledWith(1, "name", {
      ascending: true,
    });
    expect(mocks.order).toHaveBeenNthCalledWith(2, "id", {
      ascending: true,
    });
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("returns a generic unavailable response on query errors", async () => {
    mocks.order.mockImplementationOnce(() => ({
      data: null,
      error: { code: "42501", message: "table privileges are unavailable" },
    }));

    const response = await GET(request());
    const body = await response.text();

    expect(response.status).toBe(503);
    expect(body).toBe('{"ok":false}');
    expect(body).not.toContain("42501");
    expect(body).not.toContain("privileges");
  });

  it("rejects unexpected row shapes without serializing them", async () => {
    mocks.order
      .mockImplementationOnce(() => query)
      .mockImplementationOnce(() => ({
        data: [{ id: 1, name: "Unidade", code: null, status: "active" }],
        error: null,
      }));

    const response = await GET(request());

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
  });

  it("rejects unit states outside the database contract", async () => {
    mocks.order
      .mockImplementationOnce(() => query)
      .mockImplementationOnce(() => ({
        data: [
          {
            id: unitId,
            name: "Unidade A",
            code: null,
            status: "archived",
          },
        ],
        error: null,
      }));

    const response = await GET(request());

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
  });

  it("hides create capability when its resolver fails", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockRejectedValueOnce(new Error("authorization unavailable"))
      .mockRejectedValueOnce(new Error("authorization unavailable"))
      .mockRejectedValueOnce(new Error("authorization unavailable"));
    mocks.order
      .mockImplementationOnce(() => query)
      .mockImplementationOnce(() => ({ data: [], error: null }));

    const response = await GET(request());

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      ok: true,
      canCreate: false,
      canUpdate: false,
      canUpdateStatus: false,
    });
  });
});

describe("POST /api/units", () => {
  it("rejects requests failing origin or transport guards before session work", async () => {
    mocks.allowPost.mockReturnValueOnce(false);

    const response = await POST(postRequest('{"name":"Unidade A"}'));

    expect(response.status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();

    mocks.allowPostTransport.mockReturnValueOnce(false);
    const insecureTransport = await POST(postRequest('{"name":"Unidade A"}'));
    expect(insecureTransport.status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON, non-JSON media type and extra keys before auth", async () => {
    const wrongType = await POST(
      postRequest("name=Unidade", origin, "application/x-www-form-urlencoded"),
    );
    const malformed = await POST(postRequest('{"name":'));
    const extraField = await POST(
      postRequest('{"name":"Unidade A","status":"inactive"}'),
    );

    expect(wrongType.status).toBe(400);
    expect(malformed.status).toBe(400);
    expect(extraField.status).toBe(400);
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it.each(["id", "organizationId", "organization_id", "createdBy", "status"])(
    "rejects client-supplied %s before auth",
    async (key) => {
      const body = JSON.stringify({ name: "Unidade A", [key]: unitId });
      const response = await POST(postRequest(body));

      expect(response.status).toBe(400);
      expect(mocks.hasAal2).not.toHaveBeenCalled();
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["missing name", "{}"],
    ["blank name", '{"name":" \u00a0 "}'],
    ["padded name", '{"name":" Unidade A "}'],
    ["blank code", '{"name":"Unidade A","code":"   "}'],
    ["non-string code", '{"name":"Unidade A","code":42}'],
  ])("rejects %s before auth", async (_label, body) => {
    const response = await POST(postRequest(body));

    expect(response.status).toBe(400);
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies AAL1 before RBAC or database access", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);

    const response = await POST(postRequest('{"name":"Unidade A"}'));

    expect(response.status).toBe(403);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies without explicit permission before querying any table", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await POST(postRequest('{"name":"Unidade A"}'));

    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "institution.units.metadata.create",
      scope: { type: "institution" },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("derives the singleton organization and returns only the created ID", async () => {
    const response = await POST(
      postRequest('{"name":"Unidade A","code":"UA-01"}'),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true, unitId });
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "institution.units.metadata.create",
      scope: { type: "institution" },
    });
    expect(mocks.from).toHaveBeenNthCalledWith(1, "organizations");
    expect(mocks.select).toHaveBeenNthCalledWith(1, "id");
    expect(mocks.select).toHaveBeenNthCalledWith(2, "id");
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("singleton_key", true);
    expect(mocks.from).toHaveBeenNthCalledWith(2, "units");
    expect(mocks.insert).toHaveBeenCalledExactlyOnceWith({
      organization_id: organizationId,
      name: "Unidade A",
      code: "UA-01",
    });
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("allows an omitted code and persists it as null", async () => {
    const response = await POST(postRequest('{"name":"Unidade sem código"}'));

    expect(response.status).toBe(201);
    expect(mocks.insert).toHaveBeenCalledExactlyOnceWith({
      organization_id: organizationId,
      name: "Unidade sem código",
      code: null,
    });
  });

  it("does not insert if the singleton organization is missing or invalid", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null });

    const missing = await POST(postRequest('{"name":"Unidade A"}'));

    expect(missing.status).toBe(503);
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith("organizations");
    expect(mocks.insert).not.toHaveBeenCalled();

    mocks.from.mockClear();
    mocks.maybeSingle.mockResolvedValueOnce({
      data: { id: "invalid" },
      error: null,
    });
    const invalid = await POST(postRequest('{"name":"Unidade A"}'));

    expect(invalid.status).toBe(503);
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith("organizations");
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("maps duplicate code to 409 and keeps other database failures generic", async () => {
    mocks.single.mockResolvedValueOnce({
      data: null,
      error: { code: "23505" },
    });
    const duplicate = await POST(
      postRequest('{"name":"Unidade A","code":"UA-01"}'),
    );
    mocks.single.mockResolvedValueOnce({
      data: null,
      error: { code: "42501", message: "permission denied" },
    });
    const unavailable = await POST(postRequest('{"name":"Unidade A"}'));

    expect(duplicate.status).toBe(409);
    expect(await duplicate.json()).toEqual({ ok: false });
    expect(unavailable.status).toBe(503);
    expect(await unavailable.text()).toBe('{"ok":false}');
  });
});
