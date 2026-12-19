import { describe, expect, it } from "vitest";
import {
  isValidUnitId,
  isValidUuid,
  parseRequestsCreateResponse,
  parseRequestsReadResponse,
} from "./contract";

describe("M07 requests API contract", () => {
  it("accepts only the current fail-closed response as blocked", () => {
    expect(parseRequestsReadResponse(403, { ok: false })).toBe("blocked");
    expect(parseRequestsReadResponse(200, { ok: false })).toBe("unavailable");
    expect(parseRequestsReadResponse(403, { ok: true })).toBe("unavailable");
    expect(parseRequestsReadResponse(403, { ok: false, items: [] })).toBe(
      "unavailable",
    );
    expect(parseRequestsReadResponse(503, null)).toBe("unavailable");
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
