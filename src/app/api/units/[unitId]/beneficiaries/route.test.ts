import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  ilike: vi.fn(),
  order: vi.fn(),
  range: vi.fn(),
  allowRead: vi.fn(),
  hasAal2: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthSameOriginRead: mocks.allowRead,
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
const POST =
  route?.POST ??
  (async (_request: NextRequest, _context: unknown) =>
    new Response(null, { status: 501 }));
const GET =
  route?.GET ??
  (async (_request: NextRequest, _context: unknown) =>
    new Response(null, { status: 501 }));

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const userId = "11111111-1111-4111-8111-111111111111";
const beneficiaryId = "22222222-2222-4222-8222-222222222222";
const routeClient = { from: mocks.from, rpc: mocks.rpc };

function request(
  body: string,
  requestOrigin: string | null = origin,
  contentType = "application/json",
) {
  const headers = new Headers({
    "Content-Type": contentType,
    Host: "127.0.0.1:3000",
  });
  if (requestOrigin !== null) headers.set("Origin", requestOrigin);
  return new NextRequest(`${origin}/api/units/${unitId}/beneficiaries`, {
    method: "POST",
    headers,
    body,
  });
}

function listRequest(page?: string, q?: string, mode?: string) {
  const url = new URL(`/api/units/${unitId}/beneficiaries`, origin);
  if (page !== undefined) url.searchParams.set("page", page);
  if (q !== undefined) url.searchParams.set("q", q);
  if (mode !== undefined) url.searchParams.set("mode", mode);
  return new NextRequest(url, {
    method: "GET",
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
    },
  });
}

function context(id = unitId) {
  return { params: Promise.resolve({ unitId: id }) };
}

const listQuery = {
  select: mocks.select,
  eq: mocks.eq,
  ilike: mocks.ilike,
  order: mocks.order,
  range: mocks.range,
};

beforeEach(() => {
  mocks.allowRead.mockReset().mockReturnValue(true);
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
  mocks.rpc.mockReset().mockResolvedValue({ data: beneficiaryId, error: null });
  mocks.select.mockReset().mockReturnValue(listQuery);
  mocks.eq.mockReset().mockReturnValue(listQuery);
  mocks.ilike.mockReset().mockReturnValue(listQuery);
  mocks.order.mockReset().mockReturnValue(listQuery);
  mocks.range.mockReset().mockResolvedValue({ data: [], error: null });
  mocks.from.mockReset().mockReturnValue({
    select: mocks.select,
  });
  mocks.createClient.mockReset().mockReturnValue(routeClient);
});

afterEach(() => vi.unstubAllEnvs());

describe("GET /api/units/[unitId]/beneficiaries", () => {
  it("denies before querying when the same-origin browser guard fails", async () => {
    mocks.allowRead.mockReturnValueOnce(false);
    const response = await GET(listRequest(), context());

    expect(response.status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies an AAL1 session before RBAC or data queries", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);

    const response = await GET(listRequest(), context());

    expect(response.status).toBe(403);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects malformed unit UUID before authorization", async () => {
    const response = await GET(listRequest(), context("invalid-unit-id"));

    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it.each(["0", "-1", "1.5", "01", "10001", "1&x=y"])(
    "rejects invalid page %s before authorization",
    async (page) => {
      const request = listRequest(page);
      if (page === "1&x=y") request.nextUrl.searchParams.set("x", "y");
      const response = await GET(request, context());

      expect(response.status).toBe(400);
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["short after trimming", " ab "],
    ["too long", "a".repeat(101)],
    ["control character", "abc\u0000def"],
  ])("rejects a %s search before authorization", async (_label, q) => {
    const response = await GET(listRequest(undefined, q), context());

    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects repeated and unknown search keys before authorization", async () => {
    const repeated = listRequest(undefined, "abc");
    repeated.nextUrl.searchParams.append("q", "def");
    const repeatedResponse = await GET(repeated, context());
    const repeatedPage = listRequest("1", "abc");
    repeatedPage.nextUrl.searchParams.append("page", "2");
    const repeatedPageResponse = await GET(repeatedPage, context());
    const unknown = listRequest(undefined, "abc");
    unknown.nextUrl.searchParams.set("include", "private");
    const unknownResponse = await GET(unknown, context());

    expect(repeatedResponse.status).toBe(400);
    expect(repeatedPageResponse.status).toBe(400);
    expect(unknownResponse.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it.each(["abc", "a".repeat(100)])(
    "accepts a search query of allowed length (%s)",
    async (q) => {
      const response = await GET(listRequest(undefined, q), context());

      expect(response.status).toBe(200);
      expect(mocks.eq).toHaveBeenCalledExactlyOnceWith(
        "origin_unit_id",
        unitId,
      );
      expect(mocks.ilike).toHaveBeenCalledExactlyOnceWith(
        "full_name",
        expect.any(String),
      );
    },
  );

  it.each([["id", "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA", "id", unitId]])(
    "uses exact normalized %s lookup within the unit and returns no identifiers",
    async (mode, query, column, normalized) => {
      mocks.range.mockResolvedValueOnce({
        data: [
          {
            id: unitId,
            full_name: "Pessoa Sintética",
            social_name: null,
            profile_version: 1,
            cpf: "52998224725",
            phone: "5541998765432",
          },
        ],
        error: null,
      });

      const response = await GET(listRequest("1", query, mode), context());

      expect(response.status).toBe(200);
      expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
      expect(mocks.authorize).toHaveBeenCalledWith(routeClient, {
        permissionCode: "beneficiary.identity.read",
        scope: { type: "unit", unitId },
      });
      expect(mocks.eq).toHaveBeenNthCalledWith(1, "origin_unit_id", unitId);
      expect(mocks.eq).toHaveBeenNthCalledWith(2, column, normalized);
      expect(mocks.ilike).not.toHaveBeenCalled();
      expect(mocks.range).toHaveBeenCalledExactlyOnceWith(0, 0);
      expect(mocks.select).toHaveBeenCalledExactlyOnceWith(
        "id,full_name,social_name,profile_version",
      );
      const body = await response.json();
      expect(body).toEqual({
        ok: true,
        canUpdate: true,
        beneficiaries: [
          {
            id: unitId,
            fullName: "Pessoa Sintética",
            socialName: null,
            profileVersion: 1,
          },
        ],
        nextPage: null,
      });
      const serialized = JSON.stringify(body);
      expect(serialized).not.toContain("52998224725");
      expect(serialized).not.toContain("5541998765432");
    },
  );

  it.each([
    ["CPF", "529.982.247-25", "cpf"],
    ["phone", "+55 (41) 99876-5432", "phone"],
  ])(
    "blocks %s lookup by default before generic read authorization",
    async (_label, q, mode) => {
      const response = await GET(listRequest("1", q, mode), context());

      expect(response.status).toBe(403);
      const body = await response.json();
      expect(body).toEqual({ ok: false });
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.createClient).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
      expect(mocks.select).not.toHaveBeenCalled();
      const serialized = JSON.stringify(body);
      expect(serialized).not.toContain("52998224725");
      expect(serialized).not.toContain("5541998765432");
    },
  );

  it.each([
    ["unknown mode", "abc", "email"],
    ["malformed CPF", "529-982-247-25", "cpf"],
    ["partial CPF", "98224725", "cpf"],
    ["invalid CPF checksum", "123.456.789-01", "cpf"],
    ["malformed phone", "(41) CALL-ME", "phone"],
    ["short phone", "1234567", "phone"],
    ["malformed UUID", "not-a-uuid", "id"],
  ])("rejects %s before authorization or query", async (_label, q, mode) => {
    const response = await GET(listRequest("1", q, mode), context());

    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it.each(["cpf", "phone", "id"])(
    "requires an exact query for %s mode",
    async (mode) => {
      const response = await GET(listRequest("1", undefined, mode), context());

      expect(response.status).toBe(400);
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it("rejects repeated mode parameters before authorization", async () => {
    const repeated = listRequest("1", "abc", "name");
    repeated.nextUrl.searchParams.append("mode", "cpf");

    const response = await GET(repeated, context());

    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects pagination in exact identifier modes to prevent enumeration", async () => {
    const response = await GET(
      listRequest("2", "529.982.247-25", "cpf"),
      context(),
    );

    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies before querying when unit read permission is absent", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await GET(listRequest("2"), context());

    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.select).not.toHaveBeenCalled();
  });

  it("continues to RBAC when the session is AAL2", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await GET(listRequest(), context());

    expect(response.status).toBe(403);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("uses stable fixed-size paging and returns only the minimum identity fields", async () => {
    mocks.range.mockResolvedValueOnce({
      data: Array.from({ length: 51 }, (_, index) => ({
        id: `${String(index + 1).padStart(8, "0")}-bbbb-4bbb-8bbb-bbbbbbbbbbbb`,
        full_name: `Pessoa ${index + 1}`,
        social_name: null,
        profile_version: 1,
        created_by: userId,
      })),
      error: null,
    });

    const response = await GET(listRequest("3"), context());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      canUpdate: true,
      beneficiaries: Array.from({ length: 50 }, (_, index) => ({
        id: `${String(index + 1).padStart(8, "0")}-bbbb-4bbb-8bbb-bbbbbbbbbbbb`,
        fullName: `Pessoa ${index + 1}`,
        socialName: null,
        profileVersion: 1,
      })),
      nextPage: 4,
    });
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith("beneficiaries");
    expect(mocks.select).toHaveBeenCalledExactlyOnceWith(
      "id,full_name,social_name,profile_version",
    );
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("origin_unit_id", unitId);
    expect(mocks.ilike).not.toHaveBeenCalled();
    expect(mocks.order).toHaveBeenNthCalledWith(1, "full_name", {
      ascending: true,
    });
    expect(mocks.order).toHaveBeenNthCalledWith(2, "id", { ascending: true });
    expect(mocks.range).toHaveBeenCalledExactlyOnceWith(100, 150);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("trims and escapes wildcard, PostgREST-reserved and accented search text", async () => {
    const response = await GET(
      listRequest(undefined, '  João 50%_* (x), "z"  '),
      context(),
    );

    expect(response.status).toBe(200);
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("origin_unit_id", unitId);
    expect(mocks.ilike).toHaveBeenCalledExactlyOnceWith(
      "full_name",
      '"%João 50\\\\%\\\\_\\\\* (x), \\"z\\"%"',
    );
  });

  it("does not advertise a page beyond the configured maximum", async () => {
    mocks.range.mockResolvedValueOnce({
      data: Array.from({ length: 51 }, (_, index) => ({
        id: `${String(index + 1).padStart(8, "0")}-bbbb-4bbb-8bbb-bbbbbbbbbbbb`,
        full_name: `Pessoa ${index + 1}`,
        social_name: null,
        profile_version: 1,
      })),
      error: null,
    });

    const response = await GET(listRequest("10000"), context());

    expect(response.status).toBe(200);
    expect((await response.json()).nextPage).toBeNull();
    expect(mocks.range).toHaveBeenCalledExactlyOnceWith(499_950, 500_000);
  });

  it("returns no next page when there is no sentinel row", async () => {
    const response = await GET(listRequest(), context());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      canUpdate: true,
      beneficiaries: [],
      nextPage: null,
    });
  });

  it("hides update capability when its resolver fails", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockRejectedValueOnce(new Error("authorization unavailable"));

    const response = await GET(listRequest(), context());

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true, canUpdate: false });
  });
});

describe("POST /api/units/[unitId]/beneficiaries", () => {
  it("rejects a cross-origin request before creating a Supabase client", async () => {
    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa" }), "https://other.example"),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("denies an AAL1 session before RBAC or RPC", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);

    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa Sintética" })),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("continues to RBAC when the session is AAL2", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa Sintética" })),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.hasAal2).toHaveBeenCalledExactlyOnceWith(routeClient);
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "beneficiary.identity.create",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects a malformed unit path before authorization", async () => {
    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa" })),
      context("invalid-unit-id"),
    );

    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("denies when the session has no approved identity-create capability", async () => {
    mocks.authorize.mockResolvedValueOnce(null);

    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa Sintética" })),
      context(),
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(routeClient, {
      permissionCode: "beneficiary.identity.create",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it.each([
    ["missing required name", { socialName: "Nome" }],
    ["blank name", { fullName: " \u00a0 " }],
    ["client provenance", { fullName: "Pessoa", createdBy: userId }],
    [
      "forged creation timestamp",
      { fullName: "Pessoa", created_at: "2026-01-01T00:00:00Z" },
    ],
    ["forged creation actor", { fullName: "Pessoa", created_by: userId }],
    ["client unit override", { fullName: "Pessoa", originUnitId: unitId }],
    ["forged origin unit", { fullName: "Pessoa", origin_unit_id: unitId }],
    ["client ID override", { fullName: "Pessoa", id: userId }],
    ["extra personal data", { fullName: "Pessoa", cpf: "00000000000" }],
  ])("rejects %s without calling the RPC", async (_label, body) => {
    const response = await POST(request(JSON.stringify(body)), context());

    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("rejects non-JSON input before authorization or Supabase", async () => {
    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa" }), origin, "text/plain"),
      context(),
    );

    expect(response.status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("rejects an oversized body before authorization or Supabase", async () => {
    const response = await POST(
      request(JSON.stringify({ fullName: "x".repeat(33 * 1024) })),
      context(),
    );

    expect(response.status).toBe(413);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("calls the narrow RPC with only the validated identity and unit", async () => {
    const response = await POST(
      request(
        JSON.stringify({
          fullName: "  Pessoa Sintética  ",
          socialName: "  Nome Social  ",
        }),
      ),
      context(),
    );

    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body).toEqual({ ok: true, id: beneficiaryId });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith(
      "sigs_beneficiary_create",
      {
        p_unit_id: unitId,
        p_full_name: "Pessoa Sintética",
        p_social_name: "Nome Social",
      },
    );
    expect(mocks.from).not.toHaveBeenCalled();
    expect(Object.keys(body).sort()).toEqual(["id", "ok"]);
    expect(JSON.stringify(body)).not.toContain(userId);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("keeps the social name optional and normalizes it to null", async () => {
    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa Sintética" })),
      context(),
    );

    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body).toEqual({ ok: true, id: beneficiaryId });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith(
      "sigs_beneficiary_create",
      {
        p_unit_id: unitId,
        p_full_name: "Pessoa Sintética",
        p_social_name: null,
      },
    );
  });

  it("returns a generic unavailable response when Supabase denies the RPC", async () => {
    mocks.rpc.mockResolvedValueOnce({
      error: { code: "42501", message: "table privileges are unavailable" },
    });

    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa Sintética" })),
      context(),
    );

    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body).toEqual({ ok: false });
    expect(JSON.stringify(body)).not.toContain("42501");
    expect(JSON.stringify(body)).not.toContain("table privileges");
  });

  it("fails closed when the RPC response does not contain a UUID", async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: { id: beneficiaryId },
      error: null,
    });

    const response = await POST(
      request(JSON.stringify({ fullName: "Pessoa Sintética" })),
      context(),
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
  });
});
