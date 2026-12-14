import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  hasAal2: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../../../../../lib/auth/http", async (original) => {
  const actual =
    await original<typeof import("../../../../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthPost: mocks.allowedPost,
    isAllowedAuthPostTransport: mocks.allowedTransport,
  };
});
vi.mock("../../../../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));
const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const PATCH = route?.PATCH ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const associationId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const client = { from: mocks.from, rpc: mocks.rpc };
function request(body: unknown) {
  return new NextRequest(
    `${origin}/api/units/${unitId}/services/${serviceId}/departments/${associationId}`,
    {
      method: "PATCH",
      headers: {
        Host: "127.0.0.1:3000",
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}
const context = {
  params: Promise.resolve({ unitId, serviceId, associationId }),
};

beforeEach(() => {
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ subjectId: "11111111-1111-4111-8111-111111111111" });
  mocks.createClient.mockReset().mockReturnValue(client);
  mocks.from.mockReset();
  mocks.rpc.mockReset();
});

describe("PATCH service department association", () => {
  it("rejects non-end, stale-shape, and invalid-version payloads before auth", async () => {
    for (const body of [
      { action: "delete", version: 1 },
      { action: "end" },
      { action: "end", version: 1, departmentId: associationId },
      { action: "end", version: 1.2 },
    ]) {
      expect((await PATCH(request(body), context)).status).toBe(400);
    }
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("requires AAL2 before resolving the write permission", async () => {
    mocks.hasAal2.mockResolvedValue(false);
    const response = await PATCH(
      request({ action: "end", version: 1 }),
      context,
    );
    expect(response.status).toBe(403);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("requires explicit permission to manage associations", async () => {
    mocks.authorize.mockResolvedValue(null);
    const response = await PATCH(
      request({ action: "end", version: 1 }),
      context,
    );
    expect(response.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("ends an association through the scoped, versioned RPC", async () => {
    mocks.rpc.mockResolvedValue({
      data: { status: "updated", association_id: associationId, version: 2 },
      error: null,
    });

    const response = await PATCH(
      request({ action: "end", version: 1 }),
      context,
    );

    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(client, {
      permissionCode: "config.services.departments.manage",
      scope: { type: "unit", unitId },
    });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith(
      "sigs_service_department_end",
      {
        p_unit_id: unitId,
        p_service_id: serviceId,
        p_association_id: associationId,
        p_expected_version: 1,
      },
    );
    expect(mocks.from).not.toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      associationId,
      version: 2,
    });
  });

  it.each([
    {
      outcome: {
        status: "conflict",
        association_id: associationId,
        version: 2,
      },
      status: 409,
      body: { ok: false, conflict: true },
    },
    {
      outcome: { status: "not_found", association_id: null, version: null },
      status: 404,
      body: { ok: false },
    },
  ])(
    "returns $status when the RPC reports $outcome.status",
    async ({ outcome, status, body }) => {
      mocks.rpc.mockResolvedValue({ data: outcome, error: null });

      const response = await PATCH(
        request({ action: "end", version: 1 }),
        context,
      );

      expect(mocks.rpc).toHaveBeenCalledOnce();
      expect(mocks.from).not.toHaveBeenCalled();
      expect(response.status).toBe(status);
      expect(await response.json()).toEqual(body);
    },
  );

  it("fails closed when the end RPC denies execution", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { code: "42501" } });

    const response = await PATCH(
      request({ action: "end", version: 1 }),
      context,
    );

    expect(mocks.rpc).toHaveBeenCalledOnce();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
  });
});
