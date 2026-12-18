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

import { GET as getCase, PATCH } from "./[caseId]/route";
import { GET, POST } from "./route";

const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const departmentId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const caseId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const userId = "11111111-1111-4111-8111-111111111111";
const routeClient = { from: mocks.from, rpc: mocks.rpc };

function getRequest(
  path = `/api/units/${unitId}/queue?departmentId=${departmentId}`,
) {
  return new NextRequest(`${origin}${path}`, {
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
    },
  });
}
function writeRequest(
  path: string,
  body: unknown,
  method: "POST" | "PATCH" = "POST",
) {
  return new NextRequest(`${origin}${path}`, {
    method,
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
function queryFor(data: unknown) {
  const query: Record<string, unknown> = {};
  for (const method of ["select", "eq", "in", "order", "limit", "is"])
    query[method] = vi.fn(() => query);
  query.maybeSingle = vi.fn().mockResolvedValue({ data, error: null });
  // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
  query.then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve({ data: [], error: null }).then(resolve);
  return query;
}
beforeEach(() => {
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: userId });
  mocks.inDepartment.mockReset().mockResolvedValue(true);
  mocks.aal2.mockReset().mockResolvedValue(true);
  mocks.sameOrigin.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.rpc.mockReset().mockResolvedValue({ data: caseId, error: null });
  mocks.from.mockReset().mockImplementation(() => queryFor({ id: caseId }));
  mocks.createClient.mockReset().mockReturnValue(routeClient);
});

describe("queue API scope guards", () => {
  it("requires one departmentId before creating a client or querying data", async () => {
    const response = await GET(getRequest(`/api/units/${unitId}/queue`), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects incomplete or malformed queue cursors before creating a client", async () => {
    for (const query of [
      `departmentId=${departmentId}&cursorId=${caseId}`,
      `departmentId=${departmentId}&cursorArrivedAt=2026-12-14&cursorId=${caseId}`,
      `departmentId=${departmentId}&cursorArrivedAt=2026-12-14T12%3A00%3A00Z&cursorId=bad`,
      `departmentId=${departmentId}&departmentId=${departmentId}`,
      `departmentId=${departmentId}&unexpected=1`,
    ]) {
      const response = await GET(
        getRequest(`/api/units/${unitId}/queue?${query}`),
        { params: Promise.resolve({ unitId }) },
      );
      expect(response.status).toBe(400);
    }
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("passes a complete stable cursor to the scoped pagination RPC", async () => {
    const arrivedAt = "2026-12-14T12:00:00.123456Z";
    mocks.rpc.mockResolvedValueOnce({ data: [], error: null });
    const response = await GET(
      getRequest(
        `/api/units/${unitId}/queue?departmentId=${departmentId}&cursorArrivedAt=${encodeURIComponent(arrivedAt)}&cursorId=${caseId}`,
      ),
      { params: Promise.resolve({ unitId }) },
    );
    expect(response.status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_list_page", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_after_arrived_at: arrivedAt,
      p_after_id: caseId,
    });
  });

  it("returns 50 queue items and a stable cursor when the RPC returns a 51st", async () => {
    const timestamp = "2026-12-14T12:00:00.123456Z";
    const rows = Array.from({ length: 51 }, (_, index) => {
      const id = `dddddddd-dddd-4ddd-8ddd-${String(index + 1).padStart(12, "0")}`;
      return {
        id,
        case_id: id,
        beneficiary_id: userId,
        beneficiary_name: `Pessoa ${index + 1}`,
        service_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        service_name: "Atendimento",
        service_active: true,
        service_department_active: true,
        status: "waiting",
        version: 1,
        arrived_at: timestamp,
      };
    });
    mocks.rpc.mockResolvedValueOnce({ data: rows, error: null });

    const response = await GET(getRequest(), {
      params: Promise.resolve({ unitId }),
    });

    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.items).toHaveLength(50);
    expect(payload.items[0].id).toBe(rows[0].id);
    expect(payload.nextCursor).toEqual({
      arrivedAt: timestamp,
      id: rows[49].id,
    });
  });

  it("requires explicit departmentId for case history before creating a client", async () => {
    const response = await getCase(
      getRequest(`/api/units/${unitId}/queue/${caseId}`),
      { params: Promise.resolve({ unitId, caseId }) },
    );
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("denies without the paired identity permission before checking department or queue data", async () => {
    mocks.authorize.mockResolvedValueOnce(null);
    const response = await GET(getRequest(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(403);
    expect(mocks.inDepartment).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("checks the exact active department scope before any queue read", async () => {
    mocks.inDepartment.mockResolvedValueOnce(false);
    const response = await GET(getRequest(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(404);
    expect(mocks.inDepartment).toHaveBeenCalledWith(
      routeClient,
      unitId,
      departmentId,
    );
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("returns only permitted queue fields for the explicit unit and department", async () => {
    const passage = {
      id: caseId,
      case_id: caseId,
      service_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      status: "waiting",
      version: 1,
      arrived_at: "2026-12-14T12:00:00Z",
      queue_cases: { beneficiary_id: userId },
    };
    mocks.rpc.mockResolvedValueOnce({
      error: null,
      data: [
        {
          id: passage.id,
          case_id: passage.case_id,
          beneficiary_id: userId,
          beneficiary_name: "Nome Sintético",
          service_id: passage.service_id,
          service_name: "Atendimento",
          service_active: true,
          service_department_active: true,
          status: passage.status,
          version: passage.version,
          arrived_at: passage.arrived_at,
        },
      ],
    });
    const response = await GET(getRequest(), {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      canRead: true,
      canManage: true,
      items: [
        {
          id: caseId,
          caseId,
          beneficiaryId: userId,
          beneficiaryName: "Nome Sintético",
          serviceId: passage.service_id,
          serviceName: "Atendimento",
          serviceActive: true,
          serviceDepartmentActive: true,
          status: "waiting",
          version: 1,
          arrivedAt: passage.arrived_at,
        },
      ],
      nextCursor: null,
    });
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_list_page", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_after_arrived_at: null,
      p_after_id: null,
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("keeps an existing passage visible after its service and association are inactive", async () => {
    const passage = {
      id: caseId,
      case_id: caseId,
      service_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      status: "waiting",
      version: 1,
      arrived_at: "2026-12-14T12:00:00Z",
      queue_cases: { beneficiary_id: userId },
    };
    mocks.rpc.mockResolvedValueOnce({
      error: null,
      data: [
        {
          id: passage.id,
          case_id: passage.case_id,
          beneficiary_id: userId,
          beneficiary_name: "Nome Sintético",
          service_id: passage.service_id,
          service_name: "Atendimento histórico",
          service_active: false,
          service_department_active: false,
          status: passage.status,
          version: passage.version,
          arrived_at: passage.arrived_at,
        },
      ],
    });

    const response = await GET(getRequest(), {
      params: Promise.resolve({ unitId }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      items: [
        {
          id: caseId,
          serviceId: passage.service_id,
          serviceName: "Atendimento histórico",
          serviceActive: false,
          serviceDepartmentActive: false,
          status: "waiting",
        },
      ],
    });
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_list_page", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_after_arrived_at: null,
      p_after_id: null,
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("marks an existing passage when its service is active but its department association ended", async () => {
    const passage = {
      id: caseId,
      case_id: caseId,
      service_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      status: "waiting",
      version: 1,
      arrived_at: "2026-12-14T12:00:00Z",
      queue_cases: { beneficiary_id: userId },
    };
    mocks.rpc.mockResolvedValueOnce({
      error: null,
      data: [
        {
          id: passage.id,
          case_id: passage.case_id,
          beneficiary_id: userId,
          beneficiary_name: "Nome Sintético",
          service_id: passage.service_id,
          service_name: "Atendimento",
          service_active: true,
          service_department_active: false,
          status: passage.status,
          version: passage.version,
          arrived_at: passage.arrived_at,
        },
      ],
    });

    const response = await GET(getRequest(), {
      params: Promise.resolve({ unitId }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      items: [
        {
          id: caseId,
          serviceActive: true,
          serviceDepartmentActive: false,
        },
      ],
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects malformed and extra create fields before data access", async () => {
    const request = writeRequest(`/api/units/${unitId}/queue`, {
      beneficiaryId: caseId,
      departmentId,
      serviceId: caseId,
      unitId,
    });
    const response = await POST(request, {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(400);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("uses the atomic create RPC with the authorized unit and department", async () => {
    const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    const request = writeRequest(`/api/units/${unitId}/queue`, {
      beneficiaryId: caseId,
      departmentId,
      serviceId,
    });
    const response = await POST(request, {
      params: Promise.resolve({ unitId }),
    });
    expect(response.status).toBe(201);
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_create", {
      p_unit_id: unitId,
      p_beneficiary_id: caseId,
      p_department_id: departmentId,
      p_service_id: serviceId,
    });
  });

  it("still rejects new queue entries when the service is inactive", async () => {
    const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    mocks.rpc.mockResolvedValueOnce({
      data: null,
      error: { code: "42501" },
    });
    const response = await POST(
      writeRequest(`/api/units/${unitId}/queue`, {
        beneficiaryId: userId,
        departmentId,
        serviceId,
      }),
      { params: Promise.resolve({ unitId }) },
    );

    expect(response.status).toBe(403);
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_create", {
      p_unit_id: unitId,
      p_beneficiary_id: userId,
      p_department_id: departmentId,
      p_service_id: serviceId,
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("does not call the transition RPC for a terminal passage", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: "23514" } });
    const response = await PATCH(
      writeRequest(
        `/api/units/${unitId}/queue/${caseId}`,
        { departmentId, action: "call", version: 3 },
        "PATCH",
      ),
      { params: Promise.resolve({ unitId, caseId }) },
    );
    expect(response.status).toBe(422);
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_transition_case", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_case_id: caseId,
      p_expected_version: 3,
      p_action: "call",
      p_destination_service_id: null,
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("returns the observed version on a stale optimistic update", async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: null,
      error: { code: "40001", details: "4" },
    });
    const response = await PATCH(
      writeRequest(
        `/api/units/${unitId}/queue/${caseId}`,
        { departmentId, action: "recall", version: 3 },
        "PATCH",
      ),
      { params: Promise.resolve({ unitId, caseId }) },
    );
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      conflict: true,
      currentVersion: 4,
    });
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_transition_case", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_case_id: caseId,
      p_expected_version: 3,
      p_action: "recall",
      p_destination_service_id: null,
    });
  });

  it("maps a database race to 409 with the server version", async () => {
    const currentPassage = queryFor({
      id: caseId,
      status: "called",
      version: 4,
      service_id: caseId,
    });
    mocks.from.mockImplementation((table: string) =>
      table === "queue_cases" ? queryFor({ id: caseId }) : currentPassage,
    );
    mocks.rpc.mockResolvedValueOnce({
      data: null,
      error: { code: "40001", details: "5" },
    });
    const response = await PATCH(
      writeRequest(
        `/api/units/${unitId}/queue/${caseId}`,
        { departmentId, action: "recall", version: 4 },
        "PATCH",
      ),
      { params: Promise.resolve({ unitId, caseId }) },
    );
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      conflict: true,
      currentVersion: 5,
    });
  });
});
