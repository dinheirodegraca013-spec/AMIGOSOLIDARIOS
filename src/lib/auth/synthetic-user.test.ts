import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const module = Object.values(
  import.meta.glob("./synthetic-user.ts", { eager: true }),
)[0] as typeof import("./synthetic-user") | undefined;
const isApprovedSyntheticUser =
  module?.isApprovedSyntheticUser ?? (() => false);
const getApprovedSyntheticUserEmail =
  module?.getApprovedSyntheticUserEmail ?? (() => null);

const approved = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";

describe("synthetic DEV Auth user allowlist", () => {
  it("normalizes the configured email only when the synthetic identity is approved", () => {
    expect(
      getApprovedSyntheticUserEmail({
        NODE_ENV: "development",
        SIGS_DEV_AUTH_TEST_USER_ID: approved,
        SIGS_DEV_AUTH_TEST_USER_EMAIL: "  Login@Example.org  ",
      }),
    ).toBe("login@example.org");
    expect(
      getApprovedSyntheticUserEmail({
        NODE_ENV: "development",
        SIGS_DEV_AUTH_TEST_USER_ID: approved,
        SIGS_DEV_AUTH_TEST_USER_EMAIL: "not-an-email",
      }),
    ).toBeNull();
    expect(
      getApprovedSyntheticUserEmail({
        NODE_ENV: "development",
        SIGS_DEV_AUTH_TEST_USER_EMAIL: "login@example.org",
      }),
    ).toBeNull();
  });

  it("approves only the configured UUID", () => {
    expect(
      isApprovedSyntheticUser(approved, {
        NODE_ENV: "development",
        SIGS_DEV_AUTH_TEST_USER_ID: approved,
      }),
    ).toBe(true);
    expect(
      isApprovedSyntheticUser(other, {
        NODE_ENV: "development",
        SIGS_DEV_AUTH_TEST_USER_ID: approved,
      }),
    ).toBe(false);
  });

  it("allows the synthetic account on Preview", () => {
    expect(
      isApprovedSyntheticUser(approved, {
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
        SIGS_DEV_AUTH_TEST_USER_ID: approved,
      }),
    ).toBe(true);
  });

  it.each([
    { NODE_ENV: "production", VERCEL_ENV: "production" },
    { NODE_ENV: "production", VERCEL_ENV: "development" },
    { NODE_ENV: "production", VERCEL_ENV: undefined },
    { NODE_ENV: "test", VERCEL_ENV: undefined },
    { NODE_ENV: "development", VERCEL_ENV: "unknown" },
  ])("rejects synthetic identities outside DEV/Preview: %j", (environment) => {
    expect(
      isApprovedSyntheticUser(approved, {
        ...environment,
        SIGS_DEV_AUTH_TEST_USER_ID: approved,
      }),
    ).toBe(false);
  });

  it.each([undefined, "not-a-uuid", "11111111-1111-1111-1111-111111111111x"])(
    "fails closed for missing or malformed configuration: %s",
    (configuredId) => {
      expect(
        isApprovedSyntheticUser(approved, {
          NODE_ENV: "development",
          SIGS_DEV_AUTH_TEST_USER_ID: configuredId,
        }),
      ).toBe(false);
    },
  );
});
