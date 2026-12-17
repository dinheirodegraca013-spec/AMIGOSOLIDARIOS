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
const beneficiaryId = "11111111-1111-4111-8111-111111111111";
const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const passageId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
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

function writeRequest(path: string, body: unknown, method: "POST" | "PATCH") {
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

const context = (caseIdValue?: string) => ({
  params: Promise.resolve({
    unitId,
    ...(caseIdValue ? { caseId: caseIdValue } : {}),
  }),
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

describe("M06 uses only scoped RPCs for queue data", () => {
  it("reads the live queue from one RPC and preserves inactive reference flags", async () => {
    mocks.rpc.mockResolvedValueOnce({
      error: null,
      data: [
        {
          id: passageId,
          case_id: caseId,
          beneficiary_id: beneficiaryId,
          beneficiary_name: "Pessoa sintética",
          service_id: serviceId,
          service_name: "Serviço histórico",
          service_active: false,
          service_department_active: false,
          status: "waiting",
          version: 2,
          arrived_at: "2026-12-14T12:00:00Z",
        },
      ],
    });

    const response = await GET(
      readRequest(`/api/units/${unitId}/queue?departmentId=${departmentId}`),
      context(),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      items: [
        {
          id: passageId,
          caseId,
          beneficiaryId,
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

  it("reads case history from one RPC with an allowlisted projection", async () => {
    mocks.rpc.mockResolvedValueOnce({
      error: null,
      data: {
        case: {
          id: caseId,
          beneficiary_id: beneficiaryId,
          beneficiary_name: "Pessoa sintética",
          created_at: "2026-12-14T11:00:00Z",
        },
        passages: [
          {
            id: passageId,
            service_id: serviceId,
            service_name: "Atendimento",
            service_active: true,
            service_department_active: true,
            status: "waiting",
            version: 1,
            arrived_at: "2026-12-14T12:00:00Z",
            predecessor_id: null,
            events: [
              {
                id: 1,
                passage_id: passageId,
                event_type: "created",
                destination_service_id: null,
                occurred_at: "2026-12-14T12:00:00Z",
              },
            ],
          },
        ],
      },
    });

    const response = await getCase(
      readRequest(
        `/api/units/${unitId}/queue/${caseId}?departmentId=${departmentId}`,
      ),
      context(caseId),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      case: { id: caseId, beneficiaryId, beneficiaryName: "Pessoa sintética" },
      passages: [
        {
          id: passageId,
          serviceName: "Atendimento",
          events: [{ type: "created", passageId }],
        },
      ],
    });
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_case_detail", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_case_id: caseId,
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("creates queue entries without preflight table reads", async () => {
    mocks.rpc.mockResolvedValueOnce({ error: null, data: caseId });

    const response = await POST(
      writeRequest(
        `/api/units/${unitId}/queue`,
        {
          beneficiaryId,
          departmentId,
          serviceId,
        },
        "POST",
      ),
      context(),
    );

    expect(response.status).toBe(201);
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_create", {
      p_unit_id: unitId,
      p_beneficiary_id: beneficiaryId,
      p_department_id: departmentId,
      p_service_id: serviceId,
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("transitions the current case passage atomically through one RPC", async () => {
    mocks.rpc.mockResolvedValueOnce({
      error: null,
      data: { passage_id: passageId, next_passage_id: passageId, version: 2 },
    });

    const response = await PATCH(
      writeRequest(
        `/api/units/${unitId}/queue/${caseId}`,
        {
          departmentId,
          action: "call",
          version: 1,
        },
        "PATCH",
      ),
      context(caseId),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      ok: true,
      passageId,
      nextPassageId: passageId,
      version: 2,
    });
    expect(mocks.rpc).toHaveBeenCalledWith("sigs_queue_transition_case", {
      p_unit_id: unitId,
      p_department_id: departmentId,
      p_case_id: caseId,
      p_expected_version: 1,
      p_action: "call",
      p_destination_service_id: null,
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });
});
