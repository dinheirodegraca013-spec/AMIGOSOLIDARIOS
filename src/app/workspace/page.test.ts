import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getUser, getAal, createClient } = vi.hoisted(() => ({
  getUser: vi.fn(),
  getAal: vi.fn(),
  createClient: vi.fn(),
}));
const approvedUserId = "11111111-1111-4111-8111-111111111111";
vi.mock("server-only", () => ({}));
vi.mock("../../lib/supabase/server", () => ({
  createSupabaseServerComponentClient: createClient,
}));
vi.mock("next/server", () => ({ connection: async () => {} }));

const page = Object.values(
  import.meta.glob("./page.tsx", { eager: true }),
)[0] as typeof import("./page") | undefined;
const WorkspacePage = page?.default ?? (async () => null);

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  getUser.mockReset();
  getAal.mockReset().mockResolvedValue({
    data: { currentLevel: "aal1", nextLevel: "aal1" },
    error: null,
  });
  createClient.mockReset().mockResolvedValue({
    auth: { getUser, mfa: { getAuthenticatorAssuranceLevel: getAal } },
  });
});

afterEach(() => vi.unstubAllEnvs());

describe("/workspace", () => {
  it("redirects to login for a missing session", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(WorkspacePage()).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/;307;",
    });
  });

  it("redirects to login when Auth rejects a previously established session", async () => {
    getUser.mockResolvedValue({
      data: { user: { id: "stale" } },
      error: { code: "session_not_found" },
    });
    await expect(WorkspacePage()).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/?session=expired;307;",
    });
  });

  it("fails closed when reading the session throws", async () => {
    getUser.mockRejectedValue(new Error("Auth unavailable"));
    await expect(WorkspacePage()).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/;307;",
    });
  });

  it("renders only authentication status and exit even if metadata claims a role", async () => {
    getUser.mockResolvedValue({
      data: {
        user: {
          id: approvedUserId,
          email: "private@example.org",
          user_metadata: { role: "SUPER_ADMIN" },
        },
      },
      error: null,
    });

    const markup = renderToStaticMarkup(await WorkspacePage());
    expect(markup).toContain("Conta autenticada");
    expect(markup).toContain("Acesso institucional ainda não liberado");
    expect(markup).toContain("Sair");
    expect(markup).not.toContain("private@example.org");
    expect(markup).not.toContain("SUPER_ADMIN");
  });

  it("offers MFA setup to an authenticated user without a verified factor", async () => {
    getUser.mockResolvedValue({
      data: { user: { id: approvedUserId } },
      error: null,
    });
    getAal.mockResolvedValue({
      data: { currentLevel: "aal1", nextLevel: "aal1" },
      error: null,
    });

    const markup = renderToStaticMarkup(await WorkspacePage());

    expect(markup).toContain('href="/mfa"');
    expect(markup).toContain("Configurar autenticação em duas etapas");
  });

  it("shows verified MFA status after an AAL2 session", async () => {
    getUser.mockResolvedValue({
      data: { user: { id: approvedUserId } },
      error: null,
    });
    getAal.mockResolvedValue({
      data: { currentLevel: "aal2", nextLevel: "aal2" },
      error: null,
    });

    const markup = renderToStaticMarkup(await WorkspacePage());

    expect(markup).toContain("Autenticação em duas etapas confirmada");
  });

  it("redirects an AAL1 session to the challenge when a verified factor is required", async () => {
    getUser.mockResolvedValue({
      data: { user: { id: approvedUserId } },
      error: null,
    });
    getAal.mockResolvedValue({
      data: { currentLevel: "aal1", nextLevel: "aal2" },
      error: null,
    });

    await expect(WorkspacePage()).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/mfa;307;",
    });
  });

  it.each([
    {
      label: "provider error",
      response: { data: null, error: { status: 503 } },
    },
    { label: "missing levels", response: { data: {}, error: null } },
    {
      label: "unknown level",
      response: {
        data: { currentLevel: "unknown", nextLevel: "aal2" },
        error: null,
      },
    },
  ])(
    "fails closed for an unverifiable assurance result ($label)",
    async ({ response }) => {
      getUser.mockResolvedValue({
        data: { user: { id: approvedUserId } },
        error: null,
      });
      getAal.mockResolvedValue(response);

      await expect(WorkspacePage()).rejects.toMatchObject({
        digest: "NEXT_REDIRECT;replace;/;307;",
      });
    },
  );

  it("fails closed for another valid Auth user", async () => {
    getUser.mockResolvedValue({
      data: { user: { id: "22222222-2222-4222-8222-222222222222" } },
      error: null,
    });
    await expect(WorkspacePage()).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/;307;",
    });
  });

  it.each([undefined, "invalid-uuid"])(
    "fails closed with allowlist %s",
    async (configuredId) => {
      vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", configuredId);
      getUser.mockResolvedValue({
        data: { user: { id: approvedUserId } },
        error: null,
      });
      await expect(WorkspacePage()).rejects.toMatchObject({
        digest: "NEXT_REDIRECT;replace;/;307;",
      });
    },
  );

  it("rejects the Production environment even before looking up identity", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    await expect(WorkspacePage()).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/;307;",
    });
    expect(createClient).not.toHaveBeenCalled();
  });
});
