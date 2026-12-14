import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "./proxy";

const { getClaims } = vi.hoisted(() => ({
  getClaims: vi.fn().mockResolvedValue({ data: null, error: null }),
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getClaims } }),
}));

const syntheticPublishableKey = [
  "sb",
  "publishable",
  "abcdefghijklmnopqrstuv",
  "12345678",
].join("_");

const developmentSupabaseEnvironment = {
  NEXT_PUBLIC_SUPABASE_URL: "https://dev-project.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: syntheticPublishableKey,
};

describe("Proxy CSP environment integration", () => {
  afterEach(() => vi.unstubAllEnvs());

  async function getPolicy() {
    const request = new NextRequest("https://sigs.example/");
    const response = await proxy(request);
    return response.headers.get("Content-Security-Policy") ?? "";
  }

  it("keeps Vercel production closed even with development Supabase variables", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_URL,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "dev-project.supabase.co",
    );

    const policy = await getPolicy();

    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain("dev-project.supabase.co");
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).toContain("upgrade-insecure-requests");
  });

  it("fails closed when a production build has a conflicting development target", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "development");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_URL,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );

    const policy = await getPolicy();

    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain("dev-project.supabase.co");
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).not.toContain("ws://127.0.0.1");
    expect(policy).toContain("upgrade-insecure-requests");
  });

  it("keeps an unclassified production-mode local process disconnected", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );

    const policy = await getPolicy();

    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain("production-project.supabase.co");
  });

  it("keeps Preview closed while the development project is unconfirmed", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_URL,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );

    const policy = await getPolicy();

    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain("dev-project.supabase.co");
    expect(policy).not.toContain("ws://127.0.0.1");
  });

  it("TC479 adds only the approved development Supabase origin to Preview CSP", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_URL,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "dev-project.supabase.co",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST",
      "production-project.supabase.co",
    );

    const policy = await getPolicy();

    expect(policy).toContain(
      "connect-src 'self' https://dev-project.supabase.co",
    );
    expect(policy).not.toContain("production-project.supabase.co");
    expect(policy).not.toContain("ws://127.0.0.1");
    expect(policy).not.toContain("'unsafe-eval'");
  });

  it("TC480 keeps Production CSP closed until a separate Production host is approved", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://production-project.supabase.co",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "dev-project.supabase.co",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST",
      "production-project.supabase.co",
    );

    const policy = await getPolicy();

    expect(policy).toContain("connect-src 'self';");
    expect(policy).not.toContain("dev-project.supabase.co");
    expect(policy).not.toContain("production-project.supabase.co");
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).toContain("upgrade-insecure-requests");
  });

  it("TC524 keeps the requester-confirmed DEV project out of Production CSP", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
    vi.stubEnv("NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST", "");
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );

    const policy = await getPolicy();

    expect(policy).toContain("connect-src 'self';");
    expect(policy).not.toContain("ephujmowttoqckmlizpm.supabase.co");
    expect(policy).not.toContain("supabase.co");
  });

  it("allows only local HMR without Supabase config in local development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");

    const policy = await getPolicy();

    expect(policy).toContain("connect-src 'self' ws://127.0.0.1:*");
    expect(policy).not.toContain("supabase.co");
  });

  it("adds the validated native Supabase loopback only to local development CSP", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:31880");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", syntheticPublishableKey);

    expect(await getPolicy()).toContain(
      "connect-src 'self' http://127.0.0.1:31880 ws://127.0.0.1:*",
    );
  });

  it.each(["/", "/api/ready", "/api/auth/sign-out"])(
    "keeps %s reachable with CSP and without caching when Auth rejects",
    async (path) => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("VERCEL_ENV", "preview");
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
      vi.stubEnv(
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        syntheticPublishableKey,
      );
      vi.stubEnv(
        "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
        "dev-project.supabase.co",
      );
      getClaims.mockRejectedValueOnce(new SyntaxError("Invalid session data"));

      const response = await proxy(
        new NextRequest(`https://sigs.example${path}`, {
          headers: { Cookie: "sb-dev-project-auth-token=expired" },
        }),
      );

      expect(response.headers.get("x-middleware-next")).toBe("1");
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
      expect(response.headers.has("Set-Cookie")).toBe(false);
      const csp = response.headers.get("Content-Security-Policy");
      expect(csp).toContain(
        "connect-src 'self' https://dev-project.supabase.co",
      );
      expect(csp).toContain(
        `'nonce-${response.headers.get("x-middleware-request-x-nonce")}'`,
      );
    },
  );

  it.each(["/workspace", "/mfa", "/update-password"])(
    "prevents caching the private auth page %s without a session",
    async (path) => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("VERCEL_ENV", "preview");
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
      vi.stubEnv(
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        syntheticPublishableKey,
      );
      vi.stubEnv(
        "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
        "dev-project.supabase.co",
      );
      getClaims.mockResolvedValueOnce({ data: null, error: null });

      const response = await proxy(
        new NextRequest(`https://sigs.example${path}`),
      );

      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    },
  );

  it.each([
    "/api/auth/sign-in",
    "/api/auth/sign-out",
    "/api/auth/recover",
    "/api/auth/update-password",
    "/api/auth/mfa/challenge",
    "/api/auth/mfa/enroll",
  ])("prevents caching the Auth endpoint response %s", async (path) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", syntheticPublishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "dev-project.supabase.co",
    );

    const response = await proxy(
      new NextRequest(`https://sigs.example${path}`),
    );

    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("leaves Auth session refresh to Route Handlers while keeping CSP and no-store", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_URL,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      developmentSupabaseEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "dev-project.supabase.co",
    );
    const previousCalls = getClaims.mock.calls.length;

    const response = await proxy(
      new NextRequest("http://127.0.0.1:3000/api/auth/mfa/enroll", {
        headers: { Cookie: "sb-dev-project-auth-token=expired" },
      }),
    );

    expect(getClaims).toHaveBeenCalledTimes(previousCalls);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(response.headers.get("Content-Security-Policy")).toContain(
      "connect-src 'self' https://dev-project.supabase.co",
    );
  });

  it.each(["HEAD", "OPTIONS", "POST"] as const)(
    "prevents caching the Auth API for %s requests",
    async (method) => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("VERCEL_ENV", "preview");
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
      vi.stubEnv(
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        syntheticPublishableKey,
      );
      vi.stubEnv(
        "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
        "dev-project.supabase.co",
      );

      const response = await proxy(
        new NextRequest("https://sigs.example/api/auth/sign-in", { method }),
      );

      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    },
  );
});
