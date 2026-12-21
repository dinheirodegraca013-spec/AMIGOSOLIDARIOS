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
const requestId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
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
  mocks.rpc.mockReset().mockResolvedValue({ data: requestId, error: null });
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

  it("returns only scoped request metadata after authentication and read capabilities", async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [
        {
          id: requestId,
          status: "open",
          form_id: "F01",
          form_version: 1,
          created_at: "2026-12-21T04:00:00.000Z",
          referral: "must not be returned",
          equipment_requested: "must not be returned",
        },
      ],
      error: null,
    });
    const response = await GET(readRequest(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      page: 1,
      pageSize: 25,
      requests: [
        {
          id: requestId,
          status: "open",
          formId: "F01",
          formVersion: 1,
          createdAt: "2026-12-21T04:00:00.000Z",
        },
      ],
    });
    expect(mocks.authorize).toHaveBeenCalledTimes(2);
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("sigs_requests_list", {
      p_unit_id: unitId,
      p_beneficiary_id: null,
      p_request_id: null,
      p_page: 1,
      p_page_size: 25,
    });
  });

  it("rejects invalid pagination and beneficiary filters before authorization", async () => {
    for (const path of [
      `/api/units/${unitId}/requests?page=0`,
      `/api/units/${unitId}/requests?pageSize=51`,
      `/api/units/${unitId}/requests?beneficiaryId=bad`,
      `/api/units/${unitId}/requests?page=1&page=2`,
    ]) {
      const response = await GET(readRequest(path), {
        params: Promise.resolve({ unitId }),
      });
      expect(response.status).toBe(400);
    }
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("keeps a denied RPC read fail-closed", async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: null,
      error: { code: "42501" },
    });
    const response = await GET(readRequest(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
  });

  it("creates a minimal request through the scoped atomic RPC", async () => {
    const response = await POST(
      writeRequest({
        beneficiaryId,
        formId: "F01",
        formVersion: 1,
        referral: "Busca espontânea",
      }),
      { params: Promise.resolve({ unitId }) },
    );
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true, id: requestId });
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, expect.anything(), {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, expect.anything(), {
      permissionCode: "requests.records.manage",
      scope: { type: "unit", unitId },
    });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("sigs_request_create", {
      p_unit_id: unitId,
      p_beneficiary_id: beneficiaryId,
      p_form_id: "F01",
      p_form_version: 1,
      p_referral: "Busca espontânea",
      p_equipment_requested: null,
    });
  });

  it("uses only the approved equipment field for F08", async () => {
    const response = await POST(
      writeRequest({
        beneficiaryId,
        formId: "F08",
        formVersion: 1,
        referral: null,
        equipmentRequested: "Andador sintético",
      }),
      { params: Promise.resolve({ unitId }) },
    );

    expect(response.status).toBe(201);
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("sigs_request_create", {
      p_unit_id: unitId,
      p_beneficiary_id: beneficiaryId,
      p_form_id: "F08",
      p_form_version: 1,
      p_referral: null,
      p_equipment_requested: "Andador sintético",
    });
  });

  it("does not call the RPC when the scoped write capability is absent", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true })
      .mockResolvedValueOnce(null);

    const response = await POST(
      writeRequest({
        beneficiaryId,
        formId: "F01",
        formVersion: 1,
        referral: null,
      }),
      { params: Promise.resolve({ unitId }) },
    );

    expect(response.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("fails closed when database RPC execution is revoked", async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: null,
      error: { code: "42501", message: "permission denied" },
    });

    const response = await POST(
      writeRequest({
        beneficiaryId,
        formId: "F01",
        formVersion: 1,
        referral: null,
      }),
      { params: Promise.resolve({ unitId }) },
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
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
      referral: "x".repeat(201),
    },
    {
      beneficiaryId,
      formId: "F01",
      formVersion: 1,
      referral: "😀".repeat(201),
    },
    {
      beneficiaryId,
      formId: "F08",
      formVersion: 1,
      referral: null,
      equipmentRequested: "x".repeat(201),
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
