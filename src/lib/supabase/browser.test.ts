import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createBrowserClient: vi.fn(),
  readSupabasePublicConfig: vi.fn(),
  publishableKey: [
    "sb",
    "publishable",
    "abcdefghijklmnopqrstuv",
    "12345678",
  ].join("_"),
}));

vi.mock("@supabase/ssr", () => ({
  createBrowserClient: mocks.createBrowserClient,
}));
vi.mock("./config", () => ({
  readSupabasePublicConfig: mocks.readSupabasePublicConfig,
}));

import { createSupabaseBrowserClient } from "./browser";

describe("Supabase browser client", () => {
  beforeEach(() => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://development-project.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", mocks.publishableKey);
    mocks.readSupabasePublicConfig.mockReturnValue({
      url: "https://development-project.supabase.co",
      publishableKey: mocks.publishableKey,
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("uses the deployment target supplied by the server caller", () => {
    const client = { auth: {} };
    mocks.createBrowserClient.mockReturnValue(client);

    expect(createSupabaseBrowserClient("preview")).toBe(client);
    expect(mocks.readSupabasePublicConfig).toHaveBeenCalledWith(
      {
        NEXT_PUBLIC_SUPABASE_URL: "https://development-project.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: mocks.publishableKey,
      },
      "preview",
    );
  });
});
