import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
  aal2: vi.fn(),
  sameOrigin: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../../lib/auth/http")>();
  return { ...actual, isAllowedAuthSameOriginRead: mocks.sameOrigin };
});
vi.mock("../../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.aal2,
}));
vi.mock("../../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

import { GET } from "./route";

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const userId = "11111111-1111-4111-8111-111111111111";
const departmentId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const client = { auth: { getUser: vi.fn() }, from: mocks.from, rpc: mocks.rpc };
const request = () =>
  new NextRequest(`${origin}/api/units/${unitId}/queue/departments`, {
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
    },
  });

beforeEach(() => {
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: userId });
  mocks.createClient.mockReset().mockReturnValue(client);
  mocks.from.mockReset();
  mocks.rpc.mockReset().mockResolvedValue({
    data: [{ id: departmentId, name: "Recepção" }],
    error: null,
  });
  mocks.aal2.mockReset().mockResolvedValue(true);
  mocks.sameOrigin.mockReset().mockReturnValue(true);
  client.auth.getUser
    .mockReset()
    .mockResolvedValue({ data: { user: { id: userId } }, error: null });
});

describe("GET /api/units/[unitId]/queue/departments", () => {
  it("requires read and identity permissions before reading department assignments", async () => {
    mocks.authorize.mockResolvedValueOnce(null);
    const response = await GET(request(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(client.auth.getUser).not.toHaveBeenCalled();
  });

  it("rejects query parameters instead of accepting an ambiguous scope", async () => {
    const req = new NextRequest(
      `${origin}/api/units/${unitId}/queue/departments?unitId=${unitId}`,
      {
        headers: {
          Host: "127.0.0.1:3000",
          Origin: origin,
          "Sec-Fetch-Site": "same-origin",
        },
      },
    );
    const response = await GET(req, { params: Promise.resolve({ unitId }) });
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("reads department options through the private scoped RPC", async () => {
    const response = await GET(request(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      departments: [{ id: departmentId, name: "Recepção" }],
    });
    expect(client.rpc).toHaveBeenCalledWith(
      "sigs_queue_departments_for_actor",
      {
        p_unit_id: unitId,
      },
    );
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("fails closed when the scoped RPC fails", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: new Error("denied") });
    const response = await GET(request(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.from).not.toHaveBeenCalled();
  });
});

