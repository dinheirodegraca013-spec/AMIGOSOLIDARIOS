import { describe, expect, it } from "vitest";
import {
  isValidUnitId,
  isValidUuid,
  parseRequestHistoryResponse,
  parseRequestsCreateResponse,
  parseRequestsReadResponse,
} from "./contract";

describe("M07 requests API contract", () => {
  it("accepts only the current fail-closed response as blocked", () => {
    expect(parseRequestsReadResponse(403, { ok: false })).toEqual({
      type: "blocked",
    });
    expect(parseRequestsReadResponse(200, { ok: false })).toEqual({
      type: "unavailable",
    });
    expect(parseRequestsReadResponse(403, { ok: true })).toEqual({
      type: "unavailable",
    });
    expect(parseRequestsReadResponse(403, { ok: false, items: [] })).toEqual({
      type: "unavailable",
    });
    expect(parseRequestsReadResponse(503, null)).toEqual({
      type: "unavailable",
    });
  });

  it("accepts only the metadata allowlist for request history", () => {
    expect(
      parseRequestsReadResponse(200, {
        ok: true,
        page: 1,
        pageSize: 25,
        requests: [
          {
            id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
            status: "open",
            formId: "F01",
            formVersion: 1,
            createdAt: "2026-12-21T04:00:00.000Z",
          },
        ],
      }),
    ).toMatchObject({ type: "ready", requests: [{ formId: "F01" }] });
    expect(
      parseRequestsReadResponse(200, {
        ok: true,
        page: 1,
        pageSize: 25,
        requests: [
          {
            id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
            status: "open",
            formId: "F01",
            formVersion: 1,
            createdAt: "2026-12-21T04:00:00.000Z",
            referral: "narrative",
          },
        ],
      }),
    ).toEqual({ type: "unavailable" });
  });

  it("accepts status-only events and rejects narrative fields", () => {
    const requestId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    const request = {
      id: requestId,
      status: "open",
      formId: "F01",
      formVersion: 1,
      createdAt: "2026-12-21T04:00:00.000Z",
    };
    expect(
      parseRequestHistoryResponse(
        200,
        {
          ok: true,
          request,
          events: [
            {
              type: "created",
              previousStatus: null,
              nextStatus: "open",
              occurredAt: "2026-12-21T04:00:00.000Z",
            },
          ],
        },
        requestId,
      ),
    ).toMatchObject({ type: "ready", events: [{ type: "created" }] });
    expect(
      parseRequestHistoryResponse(
        200,
        {
          ok: true,
          request,
          events: [
            {
              type: "commented",
              previousStatus: null,
              nextStatus: null,
              occurredAt: "2026-12-21T04:00:00.000Z",
              comment: "narrative",
            },
          ],
        },
        requestId,
      ),
    ).toEqual({ type: "unavailable" });
  });

  it("validates unit IDs before making an API request", () => {
    expect(isValidUnitId("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(true);
    expect(isValidUnitId("not-a-uuid")).toBe(false);
    expect(isValidUuid("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb")).toBe(true);
    expect(isValidUuid("not-a-beneficiary-id")).toBe(false);
  });

  it("accepts only a successful response with a UUID protocol", () => {
    expect(
      parseRequestsCreateResponse(201, {
        ok: true,
        id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      }),
    ).toEqual({
      type: "created",
      id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    });
    expect(parseRequestsCreateResponse(403, { ok: false })).toEqual({
      type: "blocked",
    });
    expect(
      parseRequestsCreateResponse(201, { ok: true, id: "not-a-uuid" }),
    ).toEqual({ type: "unavailable" });
    expect(
      parseRequestsCreateResponse(201, {
        ok: true,
        id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        beneficiary: "synthetic PII",
      }),
    ).toEqual({ type: "unavailable" });
  });
});
