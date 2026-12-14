import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { redirect, cookieStore, serverClient } = vi.hoisted(() => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
  cookieStore: vi.fn(),
  serverClient: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("next/headers", () => ({ cookies: cookieStore }));
vi.mock("next/server", async (load) => ({
  ...(await load<typeof import("next/server")>()),
  connection: vi.fn(),
}));
vi.mock("../../lib/supabase/server", () => ({
  createSupabaseServerComponentClient: serverClient,
  createSupabaseRouteHandlerClient: () => ({
    rpc: async () => ({
      data: "721b7bbb-980f-4f01-b4ce-87ef9a7d35db",
      error: null,
    }),
    auth: {
      resetPasswordForEmail: async () => ({ error: null }),
      exchangeCodeForSession: async () => ({
        data: {
          session: { access_token: "synthetic" },
          user: { email, id: approvedUserId },
          redirectType: "recovery",
        },
        error: null,
      }),
      getClaims: async () => ({
        data: { claims: { sub: approvedUserId, session_id: "session" } },
        error: null,
      }),
    },
  }),
}));

const { default: UpdatePasswordPage = async () => null } =
  (Object.values(import.meta.glob("./page.tsx", { eager: true }))[0] as
    | typeof import("./page")
    | undefined) ?? {};
const { POST: recover = async (_request: NextRequest) => new Response(null) } =
  (Object.values(
    import.meta.glob("../api/auth/recover/route.ts", { eager: true }),
  )[0] as typeof import("../api/auth/recover/route") | undefined) ?? {};
const { GET: callback = async (_request: NextRequest) => new Response(null) } =
  (Object.values(
    import.meta.glob("../auth/callback/route.ts", { eager: true }),
  )[0] as typeof import("../auth/callback/route") | undefined) ?? {};

const email = "sigs-synthetic@example.org";
const approvedUserId = "27e22c10-9e4d-4af7-9861-417b72d291e0";
const origin = "http://127.0.0.1:3000";
const host = "127.0.0.1:3000";

beforeEach(() => {
  cookieStore.mockReset().mockResolvedValue({ get: () => undefined });
  serverClient.mockReset().mockResolvedValue({
    auth: {
      getUser: async () => ({
        data: { user: { id: approvedUserId, email, factors: [] } },
        error: null,
      }),
      getClaims: async () => ({
        data: {
          claims: { sub: approvedUserId, session_id: "session", aal: "aal1" },
        },
        error: null,
      }),
    },
  });
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("SIGS_DEV_RECOVERY_EMAIL_APPROVED", "true");
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", email);
  vi.stubEnv("SIGS_DEV_RECOVERY_TEST_EMAIL", email);
  vi.stubEnv(
    "SIGS_DEV_RECOVERY_SIGNING_KEY",
    Buffer.alloc(32, 7).toString("base64url"),
  );
});
afterEach(() => vi.unstubAllEnvs());

it("redirects the visit when there is no recovery cookie", async () => {
  await expect(UpdatePasswordPage()).rejects.toThrow("redirect:/");
});

it("renders the recovery shell without exposing password fields before status validation", async () => {
  const start = await recover(
    new NextRequest(`${origin}/api/auth/recover`, {
      method: "POST",
      headers: {
        Host: host,
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    }),
  );
  const cookie = start.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  const verified = await callback(
    new NextRequest(`${origin}/auth/callback?code=synthetic`, {
      headers: { Host: host, Cookie: cookie },
    }),
  );
  const lease = verified.headers
    .getSetCookie()
    .find((value) => value.startsWith("sigs-recovery-session="));
  expect(lease).toBeDefined();
  const marker = lease?.split(";")[0].slice("sigs-recovery-session=".length);
  cookieStore.mockResolvedValue({
    get: (key: string) =>
      key === "sigs-recovery-session" ? { value: marker } : undefined,
  });
  const markup = renderToStaticMarkup(await UpdatePasswordPage());
  expect(markup).toContain("Redefinir senha");
  expect(markup).toContain('role="status"');
  expect(markup).not.toContain('id="new-password"');
  expect(markup).not.toMatch(/<input[^>]*\sname=/i);
});

it("requires a verified TOTP before showing password fields", async () => {
  const start = await recover(
    new NextRequest(`${origin}/api/auth/recover`, {
      method: "POST",
      headers: {
        Host: host,
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    }),
  );
  const cookie = start.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  const verified = await callback(
    new NextRequest(`${origin}/auth/callback?code=synthetic`, {
      headers: { Host: host, Cookie: cookie },
    }),
  );
  const lease = verified.headers
    .getSetCookie()
    .find((value) => value.startsWith("sigs-recovery-session="));
  const marker = lease?.split(";")[0].slice("sigs-recovery-session=".length);
  cookieStore.mockResolvedValue({
    get: (key: string) =>
      key === "sigs-recovery-session" ? { value: marker } : undefined,
  });
  const markup = renderToStaticMarkup(await UpdatePasswordPage());
  expect(markup).toContain("Validando o link de recuperação");
  expect(markup).not.toContain('id="new-password"');
});
