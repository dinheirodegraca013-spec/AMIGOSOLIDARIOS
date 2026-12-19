import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  from: vi.fn(),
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
  mocks.from.mockReset();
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
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it("fails closed for a valid ID without reading or exposing request details", async () => {
    mocks.authorize.mockResolvedValue({
      client: { from: mocks.from },
      response: new NextResponse(),
    });

    const response = await GET(readRequest(), context());

    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(
      expect.any(NextRequest),
      unitId,
      "read",
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false });
    expect(mocks.from).not.toHaveBeenCalled();
  });
});
