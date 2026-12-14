import { describe, expect, it } from "vitest";
import { hasOnlySelfConnectSource } from "../../../scripts/ci/csp-http-assertions.mjs";

describe("hasOnlySelfConnectSource", () => {
  it("accepts only the self origin for the production smoke", () => {
    expect(
      hasOnlySelfConnectSource("default-src 'self'; connect-src 'self'"),
    ).toBe(true);
  });

  it("rejects an additional remote origin", () => {
    expect(
      hasOnlySelfConnectSource(
        "default-src 'self'; connect-src 'self' https://unexpected.example",
      ),
    ).toBe(false);
  });

  it("rejects a missing or malformed connect-src directive", () => {
    expect(hasOnlySelfConnectSource("default-src 'self'")).toBe(false);
    expect(hasOnlySelfConnectSource("connect-src 'self' https:")).toBe(false);
  });
});
