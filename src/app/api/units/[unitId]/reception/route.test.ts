import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  aal2: vi.fn(),
  sameOrigin: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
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
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

import { PATCH } from "./[visitId]/route";
import { GET, POST } from "./route";

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const beneficiaryId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const visitId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const routeClient = { from: mocks.from, rpc: mocks.rpc };

function request(path: string, method = "GET", body?: unknown) {
  return new NextRequest(`${origin}${path}`, {
    method,
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
      ...(method !== "GET" ? { "Content-Type": "application/json" } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}
function query(data: unknown) {
  const q: Record<string, unknown> = {};
  for (const method of ["select", "eq", "in", "is", "not", "order", "range"])
    q[method] = vi.fn(() => q);
  q.maybeSingle = vi.fn().mockResolvedValue({ data, error: null });
  // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
  q.then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve({ data, error: null }).then(resolve);
  return q;
}

beforeEach(() => {
  mocks.authorize.mockReset().mockResolvedValue({ serverResolved: true });
  mocks.aal2.mockReset().mockResolvedValue(true);
  mocks.sameOrigin.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.rpc.mockReset().mockResolvedValue({ data: visitId, error: null });
  mocks.from
    .mockReset()
    .mockImplementation((table: string) =>
      table === "reception_visits"
        ? query({ id: unitId })
        : query({ id: unitId }),
    );
  mocks.createClient.mockReset().mockReturnValue(routeClient);
});

describe("M05 reception API candidate", () => {
  it("rejects invalid unit ids before creating an authenticated client", async () => {
    const response = await GET(request("/api/units/nope/reception"), {
      params: Promise.resolve({ unitId: "nope" }),
    });
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("requires both identity and reception capability before reading", async () => {
    mocks.authorize.mockResolvedValueOnce(null);
    const response = await GET(request(`/api/units/${unitId}/reception`), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("lists only open visits in the requested unit", async () => {
    const visit = {
      id: visitId,
      beneficiary_id: beneficiaryId,
      checked_in_at: "2026-12-14T12:00:00Z",
      checked_out_at: null,
      version: 1,
    };
    mocks.from.mockImplementation((table: string) =>
      table === "reception_visits"
        ? query([visit])
        : query([{ id: beneficiaryId, full_name: "Nome", social_name: null }]),
    );
    const response = await GET(request(`/api/units/${unitId}/reception`), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      nextPage: null,
      visits: [
        {
          id: visitId,
          beneficiaryId,
          checkedInAt: visit.checked_in_at,
          version: 1,
          beneficiaryName: "Nome",
          checkedOutAt: null,
        },
      ],
    });
    const q = mocks.from.mock.results[0].value as Record<
      string,
      ReturnType<typeof vi.fn>
    >;
    expect(q.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(q.is).toHaveBeenCalledWith("checked_out_at", null);
    expect(q.range).toHaveBeenCalledWith(0, 50);
    expect(q.order).toHaveBeenNthCalledWith(2, "id", { ascending: true });
  });

  it("lists only closed visits in history view", async () => {
    const visit = {
      id: visitId,
      beneficiary_id: beneficiaryId,
      checked_in_at: "2026-12-14T12:00:00Z",
      checked_out_at: "2026-12-14T13:00:00Z",
      version: 2,
    };
    mocks.from.mockImplementation((table: string) =>
      table === "reception_visits"
        ? query([visit])
        : query([{ id: beneficiaryId, full_name: "Nome", social_name: null }]),
    );
    const response = await GET(
      request(`/api/units/${unitId}/reception?view=history`),
      { params: Promise.resolve({ unitId }) },
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      ok: true,
      nextPage: null,
      visits: [{ id: visitId, checkedOutAt: visit.checked_out_at }],
    });
    const q = mocks.from.mock.results[0].value as Record<
      string,
      ReturnType<typeof vi.fn>
    >;
    expect(q.not).toHaveBeenCalledWith("checked_out_at", "is", null);
    expect(q.order).toHaveBeenCalledWith("checked_in_at", { ascending: false });
    expect(q.order).toHaveBeenNthCalledWith(2, "id", { ascending: false });
  });

  it("returns the next page only when an extra visit exists", async () => {
    const visits = Array.from({ length: 51 }, (_, index) => ({
      id: `${index.toString(16).padStart(8, "0")}-aaaa-4aaa-8aaa-aaaaaaaaaaaa`,
      beneficiary_id: beneficiaryId,
      checked_in_at: "2026-12-14T12:00:00Z",
      checked_out_at: null,
      version: 1,
    }));
    mocks.from.mockImplementation((table: string) =>
      table === "reception_visits"
        ? query(visits)
        : query([{ id: beneficiaryId, full_name: "Nome", social_name: null }]),
    );
    const response = await GET(
      request(`/api/units/${unitId}/reception?page=2`),
      { params: Promise.resolve({ unitId }) },
    );
    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.nextPage).toBe(3);
    expect(payload.visits).toHaveLength(50);
    const q = mocks.from.mock.results[0].value as Record<
      string,
      ReturnType<typeof vi.fn>
    >;
    expect(q.range).toHaveBeenCalledWith(50, 100);
  });

  it("rejects malformed pagination before creating an authenticated client", async () => {
    const response = await GET(
      request(`/api/units/${unitId}/reception?page=0`),
      { params: Promise.resolve({ unitId }) },
    );
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("creates a check-in only for the active unit and same-unit beneficiary", async () => {
    const response = await POST(
      request(`/api/units/${unitId}/reception`, "POST", { beneficiaryId }),
      { params: Promise.resolve({ unitId }) },
    );
    expect(response.status).toBe(201);
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_reception_visit_create", {
      p_unit_id: unitId,
      p_beneficiary_id: beneficiaryId,
    });
  });

  it("denies check-in before database access when the session lacks AAL2", async () => {
    mocks.aal2.mockResolvedValueOnce(false);
    const response = await POST(
      request(`/api/units/${unitId}/reception`, "POST", { beneficiaryId }),
      { params: Promise.resolve({ unitId }) },
    );

    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("fails closed when the public check-in RPC is unavailable", async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: null,
      error: { code: "PGRST202", message: "Function not found" },
    });
    const response = await POST(
      request(`/api/units/${unitId}/reception`, "POST", { beneficiaryId }),
      { params: Promise.resolve({ unitId }) },
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_reception_visit_create", {
      p_unit_id: unitId,
      p_beneficiary_id: beneficiaryId,
    });
  });

  it("does not accept caller-supplied check-in times or exception decisions", async () => {
    const response = await POST(
      request(`/api/units/${unitId}/reception`, "POST", {
        beneficiaryId,
        checkedInAt: "2020-01-01",
        exception: "forgotten_checkout",
      }),
      { params: Promise.resolve({ unitId }) },
    );
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("checks out by visit and unit through the atomic database operation", async () => {
    const response = await PATCH(
      request(`/api/units/${unitId}/reception/${visitId}`, "PATCH", {}),
      { params: Promise.resolve({ unitId, visitId }) },
    );
    expect(response.status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_reception_visit_checkout", {
      p_visit_id: visitId,
      p_unit_id: unitId,
    });
  });

  it("rejects nonempty checkout bodies instead of accepting exception metadata", async () => {
    const response = await PATCH(
      request(`/api/units/${unitId}/reception/${visitId}`, "PATCH", {
        reason: "not approved",
      }),
      { params: Promise.resolve({ unitId, visitId }) },
    );
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("rejects oversized checkout bodies before authorization or database access", async () => {
    const response = await PATCH(
      request(`/api/units/${unitId}/reception/${visitId}`, "PATCH", {
        padding: "x".repeat(4 * 1024),
      }),
      { params: Promise.resolve({ unitId, visitId }) },
    );
    expect(response.status).toBe(413);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
});

