import { describe, expect, it } from "vitest";
import { isValidUnitId, parseRequestsReadResponse } from "./contract";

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
  });
});
