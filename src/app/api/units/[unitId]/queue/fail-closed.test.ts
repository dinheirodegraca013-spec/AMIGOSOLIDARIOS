import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  inDepartment: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
  aal2: vi.fn(),
  sameOrigin: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthSameOriginRead: mocks.sameOrigin,
    isAllowedAuthPost: mocks.allowedPost,
    isAllowedAuthPostTransport: mocks.allowedTransport,
  };
});
vi.mock("../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.aal2,
}));
vi.mock("../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../lib/authz/department-scope", () => ({
  isUserInDepartmentWithClient: mocks.inDepartment,
}));
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

import { GET as getCase } from "./[caseId]/route";
import { GET, POST } from "./route";

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const departmentId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const caseId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const beneficiaryId = "11111111-1111-4111-8111-111111111111";
const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const routeClient = { from: mocks.from, rpc: mocks.rpc };

function readRequest(path: string) {
  return new NextRequest(`${origin}${path}`, {
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
    },
  });
}

function writeRequest(path: string, body: unknown) {
  return new NextRequest(`${origin}${path}`, {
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

const context = (includeCase = false) => ({
  params: Promise.resolve({ unitId, ...(includeCase ? { caseId } : {}) }),
});

beforeEach(() => {
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: beneficiaryId });
  mocks.inDepartment.mockReset().mockResolvedValue(true);
  mocks.aal2.mockReset().mockResolvedValue(true);
  mocks.sameOrigin.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.rpc.mockReset();
  mocks.from.mockReset();
  mocks.createClient.mockReset().mockReturnValue(routeClient);
});

describe("M06 fails closed when authorization or scoped RPCs fail", () => {
  it("does not call the queue RPC when read capability is denied", async () => {
    mocks.authorize.mockImplementation(async (_client, input) =>
      input.permissionCode === "queue.entries.read"
        ? null
        : { serverResolved: true, subjectId: beneficiaryId },
    );

    const response = await GET(
      readRequest(`/api/units/${unitId}/queue?departmentId=${departmentId}`),
      context(),
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("does not call the create RPC when management capability is denied", async () => {
    mocks.authorize.mockImplementation(async (_client, input) =>
      input.permissionCode === "queue.entries.manage"
        ? null
        : { serverResolved: true, subjectId: beneficiaryId },
    );

    const response = await POST(
      writeRequest(`/api/units/${unitId}/queue`, {
        beneficiaryId,
        departmentId,
        serviceId,
      }),
      context(),
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it.each([
    ["queue read", "read"],
    ["queue write", "write"],
  ] as const)(
    "fails closed when authorization lookup throws during %s",
    async (_label, mode) => {
      mocks.authorize.mockRejectedValueOnce(new Error("private auth detail"));

      const response =
        mode === "read"
          ? await GET(
              readRequest(
                `/api/units/${unitId}/queue?departmentId=${departmentId}`,
              ),
              context(),
            )
          : await POST(
              writeRequest(`/api/units/${unitId}/queue`, {
                beneficiaryId,
                departmentId,
                serviceId,
              }),
              context(),
            );

      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ ok: false });
      expect(mocks.rpc).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["permission denial", { code: "42501", message: "private detail" }, 503],
    ["database failure", { code: "XX000", message: "private detail" }, 503],
  ])(
    "returns a generic response for queue-list %s",
    async (_label, error, status) => {
      mocks.rpc.mockResolvedValueOnce({ error, data: null });

      const response = await GET(
        readRequest(`/api/units/${unitId}/queue?departmentId=${departmentId}`),
        context(),
      );

      expect(response.status).toBe(status);
      expect(await response.json()).toEqual({ ok: false });
      expect(mocks.rpc).toHaveBeenCalledTimes(1);
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it("does not disclose case data when the scoped detail RPC throws", async () => {
    mocks.rpc.mockRejectedValueOnce(new Error("private database detail"));

    const response = await getCase(
      readRequest(
        `/api/units/${unitId}/queue/${caseId}?departmentId=${departmentId}`,
      ),
      context(true),
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("returns only a generic failure when create is denied by PostgreSQL", async () => {
    mocks.rpc.mockResolvedValueOnce({
      error: { code: "42501", message: "private database detail" },
      data: null,
    });

    const response = await POST(
      writeRequest(`/api/units/${unitId}/queue`, {
        beneficiaryId,
        departmentId,
        serviceId,
      }),
      context(),
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.from).not.toHaveBeenCalled();
  });
});
