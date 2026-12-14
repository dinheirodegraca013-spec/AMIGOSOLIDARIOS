import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  allowRead: vi.fn(),
  allowPost: vi.fn(),
  allowPostTransport: vi.fn(),
  update: vi.fn(),
  hasAal2: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../../lib/auth/http")>();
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
const GET =
  route?.GET ??
  (async (_request: NextRequest, _context: unknown) =>
    new Response(null, { status: 501 }));
const PATCH =
  route?.PATCH ??
  (async (_request: NextRequest, _context: unknown) =>
    new Response(null, { status: 501 }));

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const beneficiaryId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const userId = "11111111-1111-4111-8111-111111111111";
const routeClient = { from: mocks.from };

function request() {
  return new NextRequest(
    `${origin}/api/units/${unitId}/beneficiaries/${beneficiaryId}`,
    { method: "GET", headers: { Host: "127.0.0.1:3000" } },
  );
}

function patchRequest(
  body: string,
  requestOrigin: string | null = origin,
  contentType = "application/json",
) {
  const headers = new Headers({
    Host: "127.0.0.1:3000",
    "Content-Type": contentType,
    "Sec-Fetch-Site": "same-origin",
  });
  if (requestOrigin !== null) headers.set("Origin", requestOrigin);
  return new NextRequest(
    `${origin}/api/units/${unitId}/beneficiaries/${beneficiaryId}`,
    { method: "PATCH", headers, body },
  );
}

function context(
  unit = unitId,
  beneficiary = beneficiaryId,
): { params: Promise<{ unitId: string; beneficiaryId: string }> } {
  return {
    params: Promise.resolve({ unitId: unit, beneficiaryId: beneficiary }),
  };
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
  mocks.maybeSingle.mockReset().mockResolvedValue({
    data: {
      id: beneficiaryId,
      full_name: "Pessoa Sintética",
      social_name: null,
    },
    error: null,
  });
  mocks.eq.mockReset().mockImplementation(() => query);
  mocks.select.mockReset().mockImplementation(() => query);
  mocks.update.mockReset().mockReturnValue(query);
  mocks.from.mockReset().mockReturnValue(query);
  mocks.createClient.mockReset().mockReturnValue(routeClient);
});

const query = {
  update: mocks.update,
  select: mocks.select,
  eq: mocks.eq,
  maybeSingle: mocks.maybeSingle,
};

afterEach(() => vi.unstubAllEnvs());

describe("GET /api/units/[unitId]/beneficiaries/[beneficiaryId]", () => {
  it("rejects a request that fails the same-origin browser guard", async () => {
    mocks.allowRead.mockReturnValueOnce(false);

    const response = await GET(request(), context());

    expect(response.status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it.each([
    ["unit", "invalid-unit-id", beneficiaryId],
    ["beneficiary", unitId, "invalid-beneficiary-id"],
  ])(
    "rejects malformed %s UUID before authorization",
    async (_label, unit, beneficiary) => {
      const response = await GET(request(), context(unit, beneficiary));

      expect(response.status).toBe(400);
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it("denies an AAL1 session before RBAC or beneficiary query", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);

    const response = await GET(request(), context());

    expect(response.status).toBe(403);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("continues to RBAC when the session is AAL2", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await GET(request(), context());

    expect(response.status).toBe(403);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies without querying beneficiary data when read permission is absent", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await GET(request(), context());

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.select).not.toHaveBeenCalled();
  });

  it("reads exactly one identity in the authorized unit and returns only allowed fields", async () => {
    const response = await GET(request(), context());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      beneficiary: {
        id: beneficiaryId,
        fullName: "Pessoa Sintética",
        socialName: null,
      },
    });
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith("beneficiaries");
    expect(mocks.select).toHaveBeenCalledExactlyOnceWith(
      "id,full_name,social_name",
    );
    expect(mocks.eq).toHaveBeenCalledTimes(2);
    expect(mocks.eq).toHaveBeenNthCalledWith(1, "id", beneficiaryId);
    expect(mocks.eq).toHaveBeenNthCalledWith(2, "origin_unit_id", unitId);
    expect(mocks.maybeSingle).toHaveBeenCalledExactlyOnceWith();
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("returns a generic not-found response", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null });

    const response = await GET(request(), context());

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ ok: false });
  });

  it("returns a generic unavailable response without leaking database errors", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({
      data: null,
      error: { code: "42501", message: "table privileges are unavailable" },
    });

    const response = await GET(request(), context());
    const body = await response.text();

    expect(response.status).toBe(503);
    expect(body).toBe('{"ok":false}');
    expect(body).not.toContain("42501");
    expect(body).not.toContain("privileges");
  });
});

describe("PATCH /api/units/[unitId]/beneficiaries/[beneficiaryId]", () => {
  it("rejects requests failing the same-origin or transport guard before session work", async () => {
    mocks.allowPost.mockReturnValueOnce(false);

    const response = await PATCH(
      patchRequest('{"fullName":"Nome Atualizado"}'),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it.each([
    ["unit", "invalid-unit-id", beneficiaryId],
    ["beneficiary", unitId, "invalid-beneficiary-id"],
  ])(
    "rejects malformed %s UUID before authorization",
    async (_kind, unit, beneficiary) => {
      const response = await PATCH(
        patchRequest('{"fullName":"Nome Atualizado"}'),
        context(unit, beneficiary),
      );

      expect(response.status).toBe(400);
      expect(mocks.hasAal2).not.toHaveBeenCalled();
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it("rejects non-JSON and extra identity or provenance fields before auth", async () => {
    const wrongContentType = await PATCH(
      patchRequest(
        "fullName=Nome",
        origin,
        "application/x-www-form-urlencoded",
      ),
      context(),
    );
    const extraField = await PATCH(
      patchRequest('{"fullName":"Nome","cpf":"000"}'),
      context(),
    );
    const forgedProvenance = await PATCH(
      patchRequest(
        '{"fullName":"Nome","createdBy":"11111111-1111-4111-8111-111111111111","originUnitId":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}',
      ),
      context(),
    );

    expect(wrongContentType.status).toBe(400);
    expect(extraField.status).toBe(400);
    expect(forgedProvenance.status).toBe(400);
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies AAL1 before RBAC and database access", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);

    const response = await PATCH(
      patchRequest('{"fullName":"Nome Atualizado"}'),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies without update permission before looking up the beneficiary", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await PATCH(
      patchRequest('{"fullName":"Nome Atualizado"}'),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "beneficiary.identity.update",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("updates only permitted identity fields for the requested beneficiary in that unit", async () => {
    const response = await PATCH(
      patchRequest('{"fullName":"Nome Atualizado","socialName":"Nome Social"}'),
      context(),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "beneficiary.identity.update",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith("beneficiaries");
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({
      full_name: "Nome Atualizado",
      social_name: "Nome Social",
    });
    expect(mocks.eq).toHaveBeenCalledWith("id", beneficiaryId);
    expect(mocks.eq).toHaveBeenCalledWith("origin_unit_id", unitId);
    expect(mocks.select).toHaveBeenCalledExactlyOnceWith("id");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("leaves social name unchanged when the optional field is omitted", async () => {
    const response = await PATCH(
      patchRequest('{"fullName":"Nome Atualizado"}'),
      context(),
    );

    expect(response.status).toBe(200);
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({
      full_name: "Nome Atualizado",
    });
  });

  it("does not claim success when the scoped row is absent or the database rejects the update", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    const absent = await PATCH(
      patchRequest('{"fullName":"Nome Atualizado"}'),
      context(),
    );
    mocks.maybeSingle.mockResolvedValueOnce({
      data: null,
      error: { code: "42501", message: "update denied" },
    });
    const rejected = await PATCH(
      patchRequest('{"fullName":"Nome Atualizado"}'),
      context(),
    );

    expect(absent.status).toBe(404);
    expect(await absent.json()).toEqual({ ok: false });
    expect(rejected.status).toBe(503);
    const body = await rejected.text();
    expect(body).toBe('{"ok":false}');
    expect(body).not.toContain("42501");
    expect(body).not.toContain("update denied");
  });
});
