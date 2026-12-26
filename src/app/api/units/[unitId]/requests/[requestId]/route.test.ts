import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../shared", async (load) => ({
  ...(await load()),
  authorizeRequests: mocks.authorize,
}));

import { GET } from "./route";

const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const requestId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

function readRequest(query = "") {
  return new NextRequest(
    `http://127.0.0.1:3000/api/units/${unitId}/requests/${requestId}${query}`,
  );
}

function context(rawUnitId = unitId, rawRequestId = requestId) {
  return {
    params: Promise.resolve({ unitId: rawUnitId, requestId: rawRequestId }),
  };
}

beforeEach(() => {
  mocks.authorize.mockReset();
  mocks.rpc.mockReset();
});

describe("M07 request detail API", () => {
  it.each([
    ["invalid unit UUID", "bad", requestId, ""],
    ["invalid request UUID", unitId, "bad", ""],
    ["unexpected query parameter", unitId, requestId, "?include=history"],
  ])(
    "rejects %s before authorization or database access",
    async (_, rawUnitId, rawRequestId, query) => {
      const response = await GET(
        readRequest(query),
        context(rawUnitId, rawRequestId),
      );

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ ok: false });
      expect(mocks.authorize).not.toHaveBeenCalled();
      expect(mocks.rpc).not.toHaveBeenCalled();
    },
  );

  it("returns request status and event metadata without narrative fields", async () => {
    mocks.authorize.mockResolvedValue({
      client: { rpc: mocks.rpc },
      response: new NextResponse(),
    });
    mocks.rpc
      .mockResolvedValueOnce({
        data: [
          {
            id: requestId,
            status: "open",
            form_id: "F01",
            form_version: 1,
            created_at: "2026-12-21T04:00:00.000Z",
            description: "must not be returned",
            referral: "must not be returned",
          },
        ],
        error: null,
      })
      .mockResolvedValueOnce({
        data: [
          {
            event_type: "created",
            previous_status: null,
            next_status: "open",
            occurred_at: "2026-12-21T04:00:00.000Z",
            comment: "must not be returned",
            actor_id: "must not be returned",
          },
        ],
        error: null,
      });

    const response = await GET(readRequest(), context());

    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(
      expect.any(NextRequest),
      unitId,
      "read",
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      request: {
        id: requestId,
        status: "open",
        formId: "F01",
        formVersion: 1,
        createdAt: "2026-12-21T04:00:00.000Z",
      },
      events: [
        {
          type: "created",
          previousStatus: null,
          nextStatus: "open",
          occurredAt: "2026-12-21T04:00:00.000Z",
        },
      ],
    });
    expect(mocks.rpc).toHaveBeenNthCalledWith(1, "sigs_requests_list", {
      p_unit_id: unitId,
      p_beneficiary_id: null,
      p_request_id: requestId,
      p_page: 1,
      p_page_size: 1,
    });
    expect(mocks.rpc).toHaveBeenNthCalledWith(2, "sigs_request_events", {
      p_unit_id: unitId,
      p_request_id: requestId,
    });
  });

  it("does not request events or return a request from another scope", async () => {
    mocks.authorize.mockResolvedValue({
      client: { rpc: mocks.rpc },
      response: new NextResponse(),
    });
    mocks.rpc.mockResolvedValueOnce({ data: [], error: null });

    const response = await GET(readRequest(), context());

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("sigs_requests_list", {
      p_unit_id: unitId,
      p_beneficiary_id: null,
      p_request_id: requestId,
      p_page: 1,
      p_page_size: 1,
    });
  });
});
