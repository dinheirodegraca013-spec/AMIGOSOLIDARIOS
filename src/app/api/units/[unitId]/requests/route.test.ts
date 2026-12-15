import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  origin: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  create: vi.fn(),
  aal2: vi.fn(),
  authorize: vi.fn(),
  rpc: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../../lib/auth/http", async (load) => ({
  ...(await load()),
  isAllowedAuthSameOriginRead: mocks.origin,
  isAllowedAuthPost: mocks.allowedPost,
  isAllowedAuthPostTransport: mocks.allowedTransport,
}));
vi.mock("../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.aal2,
}));
vi.mock("../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.create,
}));

import { GET, POST } from "./route";

const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const beneficiaryId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const origin = "http://127.0.0.1:3000";
function readRequest(path = `/api/units/${unitId}/requests`) {
  return new NextRequest(`${origin}${path}`, {
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
    },
  });
}
function writeRequest(body: unknown) {
  return new NextRequest(`${origin}/api/units/${unitId}/requests`, {
    method: "POST",
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
beforeEach(() => {
  mocks.origin.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.create.mockReset().mockReturnValue({ rpc: mocks.rpc });
  mocks.aal2.mockReset().mockResolvedValue(true);
  mocks.authorize.mockReset().mockResolvedValue({ serverResolved: true });
  mocks.rpc.mockReset();
});

describe("M07 candidate API", () => {
  it("rejects malformed unit and query before creating a client", async () => {
    const invalid = await GET(readRequest(), {
      params: Promise.resolve({ unitId: "bad" }),
    });
    const queryResponse = await GET(
      readRequest(`/api/units/${unitId}/requests?x=1`),
      { params: Promise.resolve({ unitId }) },
    );
    expect(invalid.status).toBe(400);
    expect(queryResponse.status).toBe(400);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("keeps GET inaccessible after authentication and read capabilities", async () => {
    const response = await GET(readRequest(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledTimes(2);
  });

  it("keeps valid request creation closed while D00/M07 remain unapproved", async () => {
    const response = await POST(
      writeRequest({
        beneficiaryId,
        formId: "F01",
        formVersion: 1,
        referral: "Busca espontânea",
      }),
      { params: Promise.resolve({ unitId }) },
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it.each([
    {
      beneficiaryId,
      formId: "F01",
      formVersion: 2,
      referral: null,
    },
    {
      beneficiaryId,
      formId: "F01",
      formVersion: 1,
      referral: null,
      cpf: "must-not-copy",
    },
    {
      beneficiaryId,
      formId: "F01",
      formVersion: 1,
      referral: null,
      equipmentRequested: "not F08",
    },
    {
      beneficiaryId,
      formId: "F08",
      formVersion: 1,
      referral: null,
    },
    {
      beneficiaryId,
      formId: "F01",
      formVersion: 1,
      referral: "  ",
    },
    {
      beneficiaryId,
      formId: "F01",
      formVersion: 1,
      referral: null,
      formData: { address: "Rua sintética" },
    },
    {
      beneficiaryId,
      formId: "F01",
      formVersion: 1,
      referral: null,
      birthDate: "2026-02-30",
    },
  ])("rejects invalid or overbroad form payload %#", async (body) => {
    const response = await POST(writeRequest(body), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(400);
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it.each(["F01", "F02", "F03", "F04", "F05", "F06", "F07", "F08"])(
    "rejects duplicated beneficiary PII from %s instead of copying it into a request",
    async (formId) => {
      const response = await POST(
        writeRequest({
          beneficiaryId,
          formId,
          formVersion: 1,
          referral: null,
          fullName: "Nome sintético",
          cpf: "52998224725",
          rg: "RG sintético",
          susCard: "898001234567890",
          address: "Endereço sintético",
          neighborhood: "Bairro sintético",
          postalCode: "12345678",
          phone: "11999999999",
          birthDate: "1990-01-01",
          professional: "Profissional sintético",
        }),
        { params: Promise.resolve({ unitId }) },
      );

      expect(response.status).toBe(400);
      expect(mocks.create).not.toHaveBeenCalled();
      expect(mocks.rpc).not.toHaveBeenCalled();
    },
  );
});
