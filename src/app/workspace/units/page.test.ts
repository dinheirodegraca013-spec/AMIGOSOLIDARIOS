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
const UnitsPage = page?.default ?? (async () => null);

const approvedUserId = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  getUser.mockReset();
  getAal.mockReset().mockResolvedValue({
    data: { currentLevel: "aal2", nextLevel: "aal2" },
    error: null,
  });
  createClient.mockReset().mockResolvedValue({
    auth: { getUser, mfa: { getAuthenticatorAssuranceLevel: getAal } },
  });
  redirectMock.mockClear();
  getUser.mockResolvedValue({
    data: { user: { id: approvedUserId } },
    error: null,
  });
});

afterEach(() => vi.unstubAllEnvs());

describe("/workspace/units", () => {
  it("renders the units view only for an approved user with verified MFA", async () => {
    const markup = renderToStaticMarkup(await UnitsPage());
    expect(markup).toContain("Unidades");
    expect(markup).toContain("Carregando unidades");
  });

  it.each([
    { label: "no session", user: null, error: null, target: "/" },
    {
      label: "unapproved user",
      user: { id: "other" },
      error: null,
      target: "/",
    },
    {
      label: "expired session",
      user: { id: approvedUserId },
      error: { code: "session_not_found" },
      target: "/?session=expired",
    },
  ])("redirects closed for $label", async ({ user, error, target }) => {
    getUser.mockResolvedValue({ data: { user }, error });
    await expect(UnitsPage()).rejects.toThrow(
      `NEXT_REDIRECT;replace;${target};307;`,
    );
  });

  it("sends an AAL1 user to MFA and fails closed on an unknown assurance", async () => {
    getAal.mockResolvedValueOnce({
      data: { currentLevel: "aal1", nextLevel: "aal2" },
      error: null,
    });
    await expect(UnitsPage()).rejects.toThrow(
      "NEXT_REDIRECT;replace;/mfa;307;",
    );

    getAal.mockResolvedValueOnce({
      data: { currentLevel: "unknown", nextLevel: "aal2" },
      error: null,
    });
    await expect(UnitsPage()).rejects.toThrow("NEXT_REDIRECT;replace;/;307;");
  });
});
