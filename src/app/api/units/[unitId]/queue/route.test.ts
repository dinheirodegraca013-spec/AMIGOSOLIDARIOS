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
function rowsQuery(data: unknown) {
  const query: Record<string, unknown> = {};
  for (const method of ["select", "eq", "in", "order", "limit", "is"])
    query[method] = vi.fn(() => query);
  // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
  query.then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve({ data, error: null }).then(resolve);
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
    mocks.from.mockImplementation((table: string) => {
      if (table === "queue_passages") return rowsQuery([passage]);
      if (table === "beneficiaries")
        return rowsQuery([{ id: userId, full_name: "Nome Sintético" }]);
      if (table === "services")
        return rowsQuery([
          { id: passage.service_id, name: "Atendimento", status: "active" },
        ]);
      return rowsQuery([{ service_id: passage.service_id }]);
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
    });
    const queueQuery = mocks.from.mock.results[0]?.value as Record<
      string,
      ReturnType<typeof vi.fn>
    >;
    expect(queueQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(queueQuery.eq).toHaveBeenCalledWith("department_id", departmentId);
    expect(queueQuery.limit).toHaveBeenCalledWith(100);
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
    mocks.from.mockImplementation((table: string) => {
      if (table === "queue_passages") return rowsQuery([passage]);
      if (table === "beneficiaries")
        return rowsQuery([{ id: userId, full_name: "Nome Sintético" }]);
      if (table === "services")
        return rowsQuery([
          {
            id: passage.service_id,
            name: "Atendimento histórico",
            status: "inactive",
          },
        ]);
      if (table === "service_departments") return rowsQuery([]);
      return rowsQuery([]);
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
    const tables = mocks.from.mock.calls.map(([table]) => table);
    expect(tables).toContain("service_departments");
    const serviceQuery = mocks.from.mock.results.find(
      (_result, index) => mocks.from.mock.calls[index]?.[0] === "services",
    )?.value as Record<string, ReturnType<typeof vi.fn>>;
    expect(serviceQuery.eq).not.toHaveBeenCalledWith("status", "active");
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
    mocks.from.mockImplementation((table: string) => {
      if (table === "queue_passages") return rowsQuery([passage]);
      if (table === "beneficiaries")
        return rowsQuery([{ id: userId, full_name: "Nome Sintético" }]);
      if (table === "services")
        return rowsQuery([
          { id: passage.service_id, name: "Atendimento", status: "active" },
        ]);
      if (table === "service_departments") return rowsQuery([]);
      return rowsQuery([]);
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
    const associationQuery = mocks.from.mock.results.find(
      (_result, index) =>
        mocks.from.mock.calls[index]?.[0] === "service_departments",
    )?.value as Record<string, ReturnType<typeof vi.fn>>;
    expect(associationQuery.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(associationQuery.eq).toHaveBeenCalledWith(
      "department_id",
      departmentId,
    );
    expect(associationQuery.in).toHaveBeenCalledWith("service_id", [
      passage.service_id,
    ]);
    expect(associationQuery.is).toHaveBeenCalledWith("ended_at", null);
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
    mocks.from.mockImplementation((table: string) => {
      if (table === "beneficiaries") return queryFor({ id: userId });
      if (table === "services") return queryFor(null);
      if (table === "service_departments") return queryFor({ id: caseId });
      return queryFor(null);
    });
    const response = await POST(
      writeRequest(`/api/units/${unitId}/queue`, {
        beneficiaryId: userId,
        departmentId,
        serviceId,
      }),
      { params: Promise.resolve({ unitId }) },
    );

    expect(response.status).toBe(404);
    expect(mocks.rpc).not.toHaveBeenCalled();
    const serviceQuery = mocks.from.mock.results.find(
      (_result, index) => mocks.from.mock.calls[index]?.[0] === "services",
    )?.value as Record<string, ReturnType<typeof vi.fn>>;
    expect(serviceQuery.eq).toHaveBeenCalledWith("status", "active");
  });

  it("does not call the transition RPC for a terminal passage", async () => {
    const completedPassage = queryFor({
      id: caseId,
      status: "completed",
      version: 3,
      service_id: caseId,
    });
    mocks.from.mockImplementation((table: string) =>
      table === "queue_cases" ? queryFor({ id: caseId }) : completedPassage,
    );
    const response = await PATCH(
      writeRequest(
        `/api/units/${unitId}/queue/${caseId}`,
        { departmentId, action: "call", version: 3 },
        "PATCH",
      ),
      { params: Promise.resolve({ unitId, caseId }) },
    );
    expect(response.status).toBe(422);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("returns the observed version on a stale optimistic update", async () => {
    const currentPassage = queryFor({
      id: caseId,
      status: "called",
      version: 4,
      service_id: caseId,
    });
    mocks.from.mockImplementation((table: string) =>
      table === "queue_cases" ? queryFor({ id: caseId }) : currentPassage,
    );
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
    expect(mocks.rpc).not.toHaveBeenCalled();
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
