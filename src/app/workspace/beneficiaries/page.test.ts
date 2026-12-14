import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getUser, getAal, createClient, redirectMock } = vi.hoisted(() => ({
  getUser: vi.fn(),
  getAal: vi.fn(),
  createClient: vi.fn(),
  redirectMock: vi.fn((path: string): never => {
    throw new Error(`NEXT_REDIRECT;replace;${path};307;`);
  }),
}));

vi.mock("server-only", () => ({}));
vi.mock("../../../lib/supabase/server", () => ({
  createSupabaseServerComponentClient: createClient,
}));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));

const page = Object.values(
  import.meta.glob("./page.tsx", { eager: true }),
)[0] as typeof import("./page") | undefined;
const BeneficiariesPage = page?.default ?? (async () => null);

const approvedUserId = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  getUser.mockReset().mockResolvedValue({
    data: { user: { id: approvedUserId } },
    error: null,
  });
  getAal.mockReset().mockResolvedValue({
    data: { currentLevel: "aal2", nextLevel: "aal2" },
    error: null,
  });
  createClient.mockReset().mockResolvedValue({
    auth: { getUser, mfa: { getAuthenticatorAssuranceLevel: getAal } },
  });
});

afterEach(() => vi.unstubAllEnvs());

describe("/workspace/beneficiaries", () => {
  it("renders only after the approved session reaches AAL2", async () => {
    const markup = renderToStaticMarkup(await BeneficiariesPage());
    expect(markup).toContain("Beneficiários");
    expect(getAal).toHaveBeenCalledOnce();
  });

  it("redirects an AAL1 session to MFA", async () => {
    getAal.mockResolvedValue({
      data: { currentLevel: "aal1", nextLevel: "aal2" },
      error: null,
    });
    await expect(BeneficiariesPage()).rejects.toThrow(
      "NEXT_REDIRECT;replace;/mfa;307;",
    );
  });

  it("redirects a user outside the approved session allowlist to login", async () => {
    getUser.mockResolvedValue({
      data: { user: { id: "22222222-2222-4222-8222-222222222222" } },
      error: null,
    });
    await expect(BeneficiariesPage()).rejects.toThrow(
      "NEXT_REDIRECT;replace;/;307;",
    );
  });
});
