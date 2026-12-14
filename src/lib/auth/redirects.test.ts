import { describe, expect, it } from "vitest";

const { getAuthRedirectOrigin = () => undefined } =
  (Object.values(import.meta.glob("./redirects.ts", { eager: true }))[0] as
    | typeof import("./redirects")
    | undefined) ?? {};

const previewHost =
  "amigosolidariosofc-kqjwzteoy-dinheirodegraca013-specs-projects.vercel.app";

describe("Auth redirect origin", () => {
  it("uses the fixed loopback origin for local development", () => {
    expect(
      getAuthRedirectOrigin("development", { VERCEL_URL: "external.example" }),
    ).toBe("http://127.0.0.1:3000");
  });

  it("uses only the canonical Vercel Preview hostname with HTTPS", () => {
    expect(getAuthRedirectOrigin("preview", { VERCEL_URL: previewHost })).toBe(
      `https://${previewHost}`,
    );
  });

  it.each([
    undefined,
    "amigosolidariosofc.vercel.app",
    `https://${previewHost}`,
    `${previewHost}.example.org`,
    `${previewHost}/external`,
    `${previewHost}:443`,
    `${previewHost}@external.example`,
    previewHost.replace("amigosolidariosofc-", "other-project-"),
    previewHost.replace("-specs-projects", "-other-team"),
  ])("rejects unexpected Preview hostname %s", (value) => {
    expect(() =>
      getAuthRedirectOrigin("preview", { VERCEL_URL: value }),
    ).toThrow();
  });

  it.each(["production", "unclassified"] as const)(
    "rejects the %s deployment target",
    (target) => {
      expect(() =>
        getAuthRedirectOrigin(target, { VERCEL_URL: previewHost }),
      ).toThrow();
    },
  );
});
