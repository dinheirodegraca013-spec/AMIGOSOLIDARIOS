import { afterEach, describe, expect, it, vi } from "vitest";

const { connection, approvedEmail, recoveryConfig } = vi.hoisted(() => ({
  connection: vi.fn().mockResolvedValue(undefined),
  approvedEmail: vi.fn(),
  recoveryConfig: vi.fn(),
}));

vi.mock("next/server", () => ({ connection }));
vi.mock("../lib/auth/recovery", () => ({
  readRecoveryConfig: recoveryConfig,
}));
vi.mock("../lib/auth/synthetic-user", () => ({
  getApprovedSyntheticUserEmail: approvedEmail,
}));

import Home from "./page";

afterEach(() => vi.unstubAllEnvs());

describe("Home login configuration", () => {
  it("disables login when the synthetic user email is missing", async () => {
    approvedEmail.mockReturnValue(null);
    recoveryConfig.mockReturnValue(undefined);

    const page = await Home();

    expect(page.props.signInConfigured).toBe(false);
  });

  it("enables login only when the synthetic email is approved", async () => {
    approvedEmail.mockReturnValue("login@example.org");
    recoveryConfig.mockReturnValue(undefined);

    const page = await Home();

    expect(page.props.signInConfigured).toBe(true);
  });

  it("passes Production environment separately from the synthetic login gate", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    approvedEmail.mockReturnValue(null);
    recoveryConfig.mockReturnValue(undefined);

    const page = await Home();

    expect(page.props.signInConfigured).toBe(false);
    expect(page.props.productionEnvironment).toBe(true);
  });

  it("does not label Preview as Production", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    approvedEmail.mockReturnValue(null);
    recoveryConfig.mockReturnValue(undefined);

    const page = await Home();

    expect(page.props.productionEnvironment).toBe(false);
  });
});
