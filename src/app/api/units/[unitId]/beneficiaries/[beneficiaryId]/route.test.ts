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
  ifMatch: string | null = '"1"',
) {
  const headers = new Headers({
    Host: "127.0.0.1:3000",
    "Content-Type": contentType,
    "Sec-Fetch-Site": "same-origin",
  });
  if (requestOrigin !== null) headers.set("Origin", requestOrigin);
  if (ifMatch !== null) headers.set("If-Match", ifMatch);
  return new NextRequest(
    `${origin}/api/units/${unitId}/beneficiaries/${beneficiaryId}`,
    { method: "PATCH", headers, body },
  );
}

function profilePatchBody(fields: Record<string, unknown>, formId = "F01") {
  return JSON.stringify({ formId, formVersion: 1, ...fields });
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
      profile_version: 1,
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
      "id,full_name,social_name,profile_version",
    );
    expect(mocks.eq).toHaveBeenCalledTimes(2);
    expect(mocks.eq).toHaveBeenNthCalledWith(1, "id", beneficiaryId);
    expect(mocks.eq).toHaveBeenNthCalledWith(2, "origin_unit_id", unitId);
    expect(mocks.maybeSingle).toHaveBeenCalledExactlyOnceWith();
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(response.headers.get("ETag")).toBe('"1"');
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
  beforeEach(() => {
    mocks.maybeSingle.mockResolvedValue({
      data: { id: beneficiaryId, profile_version: 2 },
      error: null,
    });
  });

  it.each([null, "1", '"0"', '"01"', 'W/"1"'])(
    "requires a valid strong profile version If-Match header (%s)",
    async (ifMatch) => {
      const response = await PATCH(
        patchRequest(
          profilePatchBody({ fullName: "Nome Atualizado" }),
          origin,
          "application/json",
          ifMatch,
        ),
        context(),
      );

      expect(response.status).toBe(ifMatch === null ? 428 : 400);
      expect(mocks.from).not.toHaveBeenCalled();
      expect(mocks.update).not.toHaveBeenCalled();
    },
  );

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
        patchRequest(profilePatchBody({ fullName: "Nome Atualizado" })),
        context(unit, beneficiary),
      );

      expect(response.status).toBe(400);
      expect(mocks.hasAal2).not.toHaveBeenCalled();
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it("rejects non-JSON and fields outside F01-F08 or forged provenance before auth", async () => {
    const wrongContentType = await PATCH(
      patchRequest(
        "fullName=Nome",
        origin,
        "application/x-www-form-urlencoded",
      ),
      context(),
    );
    const extraField = await PATCH(
      patchRequest(
        profilePatchBody({ fullName: "Nome", socialName: "Nome social" }),
      ),
      context(),
    );
    const forgedProvenance = await PATCH(
      patchRequest(
        profilePatchBody({
          fullName: "Nome",
          createdBy: "11111111-1111-4111-8111-111111111111",
          originUnitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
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
      patchRequest(profilePatchBody({ fullName: "Nome Atualizado" })),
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
      patchRequest(profilePatchBody({ fullName: "Nome Atualizado" })),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, routeClient, {
      permissionCode: "beneficiary.identity.update",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it.each([
    ["address", { address: "Rua Sintética" }],
    ["phone", { phone: "11999999999" }],
  ])(
    "fails closed for common %s writes unless beneficiary.profile.update is approved",
    async (_field, fields) => {
      mocks.authorize
        .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
        .mockResolvedValueOnce(null);

      const response = await PATCH(
        patchRequest(profilePatchBody(fields)),
        context(),
      );

      expect(response.status).toBe(403);
      expect(mocks.authorize).toHaveBeenNthCalledWith(1, routeClient, {
        permissionCode: "beneficiary.identity.update",
        scope: { type: "unit", unitId },
      });
      expect(mocks.authorize).toHaveBeenNthCalledWith(2, routeClient, {
        permissionCode: "beneficiary.profile.update",
        scope: { type: "unit", unitId },
      });
      expect(mocks.from).not.toHaveBeenCalled();
      expect(mocks.update).not.toHaveBeenCalled();
    },
  );

  it("updates only permitted identity fields for the requested beneficiary in that unit", async () => {
    const response = await PATCH(
      patchRequest(profilePatchBody({ fullName: "Nome Atualizado" })),
      context(),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, routeClient, {
      permissionCode: "beneficiary.identity.update",
      scope: { type: "unit", unitId },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, routeClient, {
      permissionCode: "beneficiary.profile.update",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith("beneficiaries");
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({
      full_name: "Nome Atualizado",
    });
    expect(mocks.eq).toHaveBeenCalledWith("id", beneficiaryId);
    expect(mocks.eq).toHaveBeenCalledWith("origin_unit_id", unitId);
    expect(mocks.select).toHaveBeenCalledExactlyOnceWith("id,profile_version");
    expect(mocks.eq).toHaveBeenCalledWith("profile_version", 1);
    expect(response.headers.get("ETag")).toBe('"2"');
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("normalizes and persists only the central fields listed by F01-F08", async () => {
    const response = await PATCH(
      patchRequest(
        profilePatchBody(
          {
            fullName: "  Pessoa Sintética Atualizada ",
            rg: " RG-SINTETICO-42 ",
            cpf: "529.982.247-25",
            susCard: "123 456 789 012 345",
            address: "  Rua Sintética, 10 ",
            neighborhood: " Centro ",
            postalCode: "12345-678",
            phone: "+55 (11) 99999-9999",
          },
          "F02",
        ),
      ),
      context(),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({
      full_name: "Pessoa Sintética Atualizada",
      rg: "RG-SINTETICO-42",
      cpf: "52998224725",
      sus_card_number: "123456789012345",
      address: "Rua Sintética, 10",
      neighborhood: "Centro",
      postal_code: "12345678",
      phone: "5511999999999",
    });
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });

  it.each([
    ["bad checksum CPF", { cpf: "52998224724" }, "F02"],
    ["formatted but malformed CPF", { cpf: "529-982-247-25" }, "F02"],
    ["impossible birth date", { birthDate: "2001-02-29" }, "F02"],
    ["future birth date", { birthDate: "2999-01-01" }, "F02"],
    ["invalid SUS card", { susCard: "CNS-SINTETICO-001" }, "F02"],
    ["invalid postal code", { postalCode: "1234-567" }, "F02"],
    ["invalid phone", { phone: "1234567" }, "F01"],
    ["blank address", { address: "   " }, "F01"],
    [
      "registration date is server-generated",
      { registrationDate: "2026-12-14" },
      "F01",
    ],
    [
      "referral belongs to the request",
      { referral: "indicação sintética" },
      "F01",
    ],
    [
      "professional belongs to the service request",
      { professional: "Profissional" },
      "F04",
    ],
    [
      "equipment belongs to F08 request data",
      { equipmentRequested: "Andador" },
      "F08",
    ],
  ])(
    "rejects invalid or non-profile F01-F08 input: %s before auth",
    async (_label, fields, formId) => {
      const response = await PATCH(
        patchRequest(profilePatchBody(fields, formId)),
        context(),
      );

      expect(response.status).toBe(400);
      expect(mocks.hasAal2).not.toHaveBeenCalled();
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it.each([
    [
      "F01",
      {
        fullName: "Pessoa",
        address: "Rua",
        neighborhood: "Centro",
        phone: "11999999999",
      },
      {
        full_name: "Pessoa",
        address: "Rua",
        neighborhood: "Centro",
        phone: "11999999999",
      },
    ],
    [
      "F02",
      {
        fullName: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        susCard: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postalCode: "12345678",
        phone: "11999999999",
      },
      {
        full_name: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        sus_card_number: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postal_code: "12345678",
        phone: "11999999999",
      },
    ],
    [
      "F03",
      {
        fullName: "Pessoa",
        address: "Rua",
        neighborhood: "Centro",
        phone: "11999999999",
      },
      {
        full_name: "Pessoa",
        address: "Rua",
        neighborhood: "Centro",
        phone: "11999999999",
      },
    ],
    [
      "F04",
      {
        fullName: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        susCard: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postalCode: "12345678",
        phone: "11999999999",
      },
      {
        full_name: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        sus_card_number: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postal_code: "12345678",
        phone: "11999999999",
      },
    ],
    [
      "F05",
      {
        fullName: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        susCard: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postalCode: "12345678",
        phone: "11999999999",
      },
      {
        full_name: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        sus_card_number: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postal_code: "12345678",
        phone: "11999999999",
      },
    ],
    [
      "F06",
      {
        fullName: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        susCard: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postalCode: "12345678",
        phone: "11999999999",
      },
      {
        full_name: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        sus_card_number: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postal_code: "12345678",
        phone: "11999999999",
      },
    ],
    [
      "F07",
      {
        fullName: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        susCard: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postalCode: "12345678",
        phone: "11999999999",
      },
      {
        full_name: "Pessoa",
        rg: "RG-1",
        cpf: "52998224725",
        sus_card_number: "123456789012345",
        address: "Rua",
        neighborhood: "Centro",
        postal_code: "12345678",
        phone: "11999999999",
      },
    ],
    [
      "F08",
      { fullName: "Pessoa", address: "Rua", phone: "11999999999" },
      {
        full_name: "Pessoa",
        address: "Rua",
        phone: "11999999999",
      },
    ],
  ])(
    "accepts only the central-profile fields allowed by %s",
    async (formId, fields, expectedUpdate) => {
      const response = await PATCH(
        patchRequest(profilePatchBody(fields, formId)),
        context(),
      );

      expect(response.status).toBe(200);
      expect(mocks.update).toHaveBeenCalledExactlyOnceWith(expectedUpdate);
    },
  );

  it("rejects a valid F01 field when the selected form is F08", async () => {
    const response = await PATCH(
      patchRequest(profilePatchBody({ neighborhood: "Centro" }, "F08")),
      context(),
    );

    expect(response.status).toBe(400);
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
  });

  it("requires additional field capabilities for restricted and health identifiers", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce(null);

    const restricted = await PATCH(
      patchRequest(profilePatchBody({ cpf: "52998224725" }, "F02")),
      context(),
    );

    expect(restricted.status).toBe(403);
    expect(mocks.authorize).toHaveBeenNthCalledWith(3, routeClient, {
      permissionCode: "beneficiary.identity.update.restricted",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();

    mocks.authorize
      .mockReset()
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce(null);
    const health = await PATCH(
      patchRequest(profilePatchBody({ susCard: "123456789012345" }, "F02")),
      context(),
    );

    expect(health.status).toBe(403);
    expect(mocks.authorize).toHaveBeenNthCalledWith(3, routeClient, {
      permissionCode: "beneficiary.health.identity.update",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("keeps birth-date writes blocked until D00-03/04/16 approval", async () => {
    const response = await PATCH(
      patchRequest(profilePatchBody({ birthDate: "2000-01-01" }, "F02")),
      context(),
    );

    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, routeClient, {
      permissionCode: "beneficiary.identity.update",
      scope: { type: "unit", unitId },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, routeClient, {
      permissionCode: "beneficiary.profile.update",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects an unsupported form version before authentication", async () => {
    const response = await PATCH(
      patchRequest('{"formId":"F01","formVersion":2,"fullName":"Pessoa"}'),
      context(),
    );

    expect(response.status).toBe(400);
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
  });

  it("allows explicitly clearing a nullable central field", async () => {
    const response = await PATCH(
      patchRequest(profilePatchBody({ phone: null })),
      context(),
    );

    expect(response.status).toBe(200);
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({ phone: null });
  });

  it("rejects an empty patch and a nullable full name", async () => {
    const empty = await PATCH(
      patchRequest('{"formId":"F01","formVersion":1}'),
      context(),
    );
    const nullName = await PATCH(
      patchRequest(profilePatchBody({ fullName: null })),
      context(),
    );

    expect(empty.status).toBe(400);
    expect(nullName.status).toBe(400);
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("updates only submitted fields and leaves omitted profile fields unchanged", async () => {
    const response = await PATCH(
      patchRequest(profilePatchBody({ fullName: "Nome Atualizado" })),
      context(),
    );

    expect(response.status).toBe(200);
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({
      full_name: "Nome Atualizado",
    });
  });

  it("returns a generic precondition failure for a stale version without exposing or claiming a write", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null });

    const response = await PATCH(
      patchRequest(
        profilePatchBody({ fullName: "Nome Sintético Concorrente" }),
        origin,
        "application/json",
        '"1"',
      ),
      context(),
    );
    const body = await response.text();

    expect(response.status).toBe(412);
    expect(body).toBe('{"ok":false}');
    expect(body).not.toContain("Nome Sintético Concorrente");
    expect(response.headers.get("ETag")).toBeNull();
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({
      full_name: "Nome Sintético Concorrente",
    });
    expect(mocks.eq).toHaveBeenCalledWith("profile_version", 1);
  });

  it("returns one success and one precondition failure for concurrent same-version writes", async () => {
    let currentVersion = 1;
    mocks.maybeSingle.mockImplementation(async () => {
      if (currentVersion !== 1) return { data: null, error: null };
      currentVersion = 2;
      return {
        data: { id: beneficiaryId, profile_version: currentVersion },
        error: null,
      };
    });

    const [first, second] = await Promise.all([
      PATCH(
        patchRequest(profilePatchBody({ fullName: "Pessoa Sintética A" })),
        context(),
      ),
      PATCH(
        patchRequest(profilePatchBody({ fullName: "Pessoa Sintética B" })),
        context(),
      ),
    ]);
    const statuses = [first.status, second.status].sort((a, b) => a - b);

    expect(statuses).toEqual([200, 412]);
    expect(mocks.maybeSingle).toHaveBeenCalledTimes(2);
    expect(mocks.eq).toHaveBeenCalledWith("profile_version", 1);
    expect(currentVersion).toBe(2);
    expect(await first.text()).not.toContain("Pessoa Sintética");
    expect(await second.text()).not.toContain("Pessoa Sintética");
  });

  it("does not claim success when the scoped row is absent or the database rejects the update", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    const absent = await PATCH(
      patchRequest(profilePatchBody({ fullName: "Nome Atualizado" })),
      context(),
    );
    mocks.maybeSingle.mockResolvedValueOnce({
      data: null,
      error: { code: "42501", message: "update denied" },
    });
    const rejected = await PATCH(
      patchRequest(profilePatchBody({ fullName: "Nome Atualizado" })),
      context(),
    );

    expect(absent.status).toBe(412);
    expect(await absent.json()).toEqual({ ok: false });
    expect(rejected.status).toBe(503);
    const body = await rejected.text();
    expect(body).toBe('{"ok":false}');
    expect(body).not.toContain("42501");
    expect(body).not.toContain("update denied");
  });
});
