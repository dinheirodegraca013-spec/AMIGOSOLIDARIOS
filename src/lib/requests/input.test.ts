import { describe, expect, it } from "vitest";
import { isWithinRequestTextLimit } from "./input";

describe("M07 request text limits", () => {
  it("counts Unicode code points consistently", () => {
    expect(isWithinRequestTextLimit("x".repeat(200))).toBe(true);
    expect(isWithinRequestTextLimit("x".repeat(201))).toBe(false);
    expect(isWithinRequestTextLimit("😀".repeat(200))).toBe(true);
    expect(isWithinRequestTextLimit("😀".repeat(201))).toBe(false);
  });
});
