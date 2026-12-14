import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { redirect, createClient, readSession } = vi.hoisted(() => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
  createClient: vi.fn(),
  readSession: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("../../lib/auth/mfa", () => ({ readMfaSession: readSession }));
vi.mock("../../lib/supabase/server", () => ({
  createSupabaseServerComponentClient: createClient,
}));

const page = Object.values(
  import.meta.glob("./page.tsx", { eager: true }),
)[0] as typeof import("./page") | undefined;
const MfaPage = page?.default ?? (() => null);

const userId = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", userId);
  redirect.mockClear();
  createClient.mockReset().mockResolvedValue({ auth: { getUser: vi.fn() } });
  readSession.mockReset().mockResolvedValue(undefined);
});

afterEach(() => vi.unstubAllEnvs());

describe("/mfa server access gate", () => {
  it("redirects before rendering MFA setup when there is no approved session", async () => {
    await expect(MfaPage()).rejects.toThrow("redirect:/");
    expect(readSession).toHaveBeenCalledWith({ getUser: expect.any(Function) });
  });

  it("renders the MFA form only for an approved session", async () => {
    readSession.mockResolvedValue({ user: { id: userId }, sessionId: "test" });
    const markup = renderToStaticMarkup(await MfaPage());
    expect(markup).toContain("Configurar ou confirmar");
  });

  it("fails closed in Production before creating an Auth client", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    await expect(MfaPage()).rejects.toThrow("redirect:/");
    expect(createClient).not.toHaveBeenCalled();
  });
});
