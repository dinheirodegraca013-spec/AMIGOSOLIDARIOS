import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { hasCurrentAal2Session } from "./assurance";

function client(result: unknown) {
  return {
    auth: {
      mfa: {
        getAuthenticatorAssuranceLevel: vi.fn().mockResolvedValue(result),
      },
    },
  };
}

describe("hasCurrentAal2Session", () => {
  it("requires current and next assurance levels to be aal2", async () => {
    expect(
      await hasCurrentAal2Session(
        client({ data: { currentLevel: "aal2", nextLevel: "aal2" } }),
      ),
    ).toBe(true);
  });

  it.each([
    { data: { currentLevel: "aal1", nextLevel: "aal2" } },
    { data: { currentLevel: "aal2", nextLevel: "aal1" } },
    { data: { currentLevel: null, nextLevel: "aal2" } },
    { data: { currentLevel: "aal2", nextLevel: null } },
    { data: { currentLevel: "aal2", nextLevel: "aal2" }, error: {} },
    null,
  ])("fails closed for incomplete or non-AAL2 results", async (result) => {
    expect(await hasCurrentAal2Session(client(result))).toBe(false);
  });

  it("fails closed when the assurance request throws", async () => {
    const request = vi.fn().mockRejectedValue(new Error("unavailable"));
    const invalidClient = {
      auth: { mfa: { getAuthenticatorAssuranceLevel: request } },
    };

    expect(await hasCurrentAal2Session(invalidClient)).toBe(false);
  });
});
