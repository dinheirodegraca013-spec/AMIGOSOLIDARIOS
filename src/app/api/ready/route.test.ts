import { once } from "node:events";
import { createServer } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

vi.mock("server-only", () => ({}));

const publishableKey = "sb_publishable_abcdefghijklmnopqrstuv_12345678"; // gitleaks:allow: fake publishable key used by tests

describe("GET /api/ready", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("does not report ready while public Supabase signup is enabled", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "SIGS_DEV_AUTH_TEST_USER_ID",
      "11111111-1111-4111-8111-111111111111",
    );
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", "login@example.org");
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 404 }))
        .mockResolvedValueOnce(
          Response.json({ disable_signup: false, external: { email: true } }),
        ),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: "not_ready",
      service: "sigs-web",
      checks: {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "enabled",
        syntheticAuthAllowlist: "configured",
      },
    });
  });

  it("reports both blockers when public signup and the synthetic allowlist are missing", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", undefined);
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 404 }))
        .mockResolvedValueOnce(Response.json({ disable_signup: false })),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: "not_ready",
      service: "sigs-web",
      checks: {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "enabled",
        syntheticAuthAllowlist: "unconfigured",
      },
    });
  });

  it("reports readiness only when Supabase Auth and REST are reachable and public signup is disabled", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "SIGS_DEV_AUTH_TEST_USER_ID",
      "11111111-1111-4111-8111-111111111111",
    );
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", "login@example.org");
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    const timeoutSpy = vi.spyOn(AbortSignal, "timeout");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(
        Response.json({ disable_signup: true, external: { email: true } }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://ephujmowttoqckmlizpm.supabase.co/auth/v1/health",
      expect.objectContaining({
        method: "GET",
        headers: { apikey: publishableKey },
        cache: "no-store",
        redirect: "error",
        signal: expect.any(AbortSignal),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "https://ephujmowttoqckmlizpm.supabase.co/rest/v1/__sigs_readiness_probe?select=id&limit=0",
      expect.objectContaining({
        method: "GET",
        headers: {
          apikey: publishableKey,
        },
        cache: "no-store",
        redirect: "error",
        signal: expect.any(AbortSignal),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      "https://ephujmowttoqckmlizpm.supabase.co/auth/v1/settings",
      expect.objectContaining({
        method: "GET",
        headers: { apikey: publishableKey },
        cache: "no-store",
        redirect: "error",
        signal: expect.any(AbortSignal),
      }),
    );
    expect(timeoutSpy).toHaveBeenCalledTimes(1);
    expect(timeoutSpy).toHaveBeenCalledWith(8_000);
    expect(
      new Set(fetchMock.mock.calls.map(([, init]) => init?.signal)).size,
    ).toBe(1);
    expect(body).toMatchObject({
      status: "ready",
      checks: {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "disabled",
        syntheticAuthAllowlist: "configured",
      },
    });
    expect(JSON.stringify(body)).not.toContain(publishableKey);
    expect(JSON.stringify(body)).not.toContain("ephujmowttoqckmlizpm");
  });

  it("does not report ready when the synthetic allowlist is missing", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", undefined);
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 404 }))
        .mockResolvedValueOnce(Response.json({ disable_signup: true })),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: "not_ready",
      service: "sigs-web",
      checks: {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "disabled",
        syntheticAuthAllowlist: "unconfigured",
      },
    });
    expect(JSON.stringify(body)).not.toContain(
      "11111111-1111-4111-8111-111111111111",
    );
  });

  it("does not report ready when the synthetic account email is missing", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv(
      "SIGS_DEV_AUTH_TEST_USER_ID",
      "11111111-1111-4111-8111-111111111111",
    );
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", undefined);
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 404 }))
        .mockResolvedValueOnce(
          Response.json({ disable_signup: true, external: { email: true } }),
        ),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.checks).toMatchObject({
      publicSignupPolicy: "disabled",
      syntheticAuthAllowlist: "unconfigured",
    });
    expect(JSON.stringify(body)).not.toContain("login@example.org");
  });

  it("does not report ready when email/password sign-in is disabled", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "SIGS_DEV_AUTH_TEST_USER_ID",
      "11111111-1111-4111-8111-111111111111",
    );
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", "login@example.org");
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 404 }))
        .mockResolvedValueOnce(
          Response.json({ disable_signup: true, external: { email: false } }),
        ),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.checks.emailPasswordAuth).toBe("disabled");
  });

  it("does not report ready when email/password sign-in cannot be verified", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "SIGS_DEV_AUTH_TEST_USER_ID",
      "11111111-1111-4111-8111-111111111111",
    );
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", "login@example.org");
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 404 }))
        .mockResolvedValueOnce(Response.json({ disable_signup: true })),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.checks.emailPasswordAuth).toBe("unverified");
  });

  it("does not report ready when Supabase REST is unavailable", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 503 })),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: "not_ready",
      service: "sigs-web",
      checks: {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "unavailable",
      },
    });
  });

  it("returns generic 503 when Supabase Auth returns an error", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 503 })),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body).toEqual({
      status: "not_ready",
      service: "sigs-web",
      checks: {
        supabaseConfiguration: "valid",
        supabaseAuth: "unavailable",
      },
    });
    expect(JSON.stringify(body)).not.toContain(publishableKey);
    expect(JSON.stringify(body)).not.toContain("ephujmowttoqckmlizpm");
  });

  it("returns generic 503 when the Supabase Auth health request fails", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network error")),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: "not_ready",
      service: "sigs-web",
      checks: {
        supabaseConfiguration: "valid",
        supabaseAuth: "unavailable",
      },
    });
  });

  it("returns generic 503 when the Supabase Auth health request times out", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    const timeoutSignal = AbortSignal.abort(
      new DOMException("The operation timed out", "TimeoutError"),
    );
    const timeoutSpy = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(timeoutSignal);
    const fetchMock = vi.fn().mockRejectedValue(timeoutSignal.reason);
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();
    const body = await response.json();

    expect(timeoutSpy).toHaveBeenCalledWith(8_000);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://ephujmowttoqckmlizpm.supabase.co/auth/v1/health",
      expect.objectContaining({ signal: timeoutSignal }),
    );
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body).toEqual({
      status: "not_ready",
      service: "sigs-web",
      checks: {
        supabaseConfiguration: "valid",
        supabaseAuth: "unavailable",
      },
    });
    expect(JSON.stringify(body)).not.toContain(publishableKey);
    expect(JSON.stringify(body)).not.toContain("ephujmowttoqckmlizpm");
  });

  it("does not expose Production configuration diagnostics when the target is invalid", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://wrong.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body).toEqual({
      status: "not_ready",
      service: "sigs-web",
    });
  });

  it("keeps Production readiness diagnostics generic when an upstream error contains secrets", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://production-project.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST",
      "production-project.supabase.co",
    );
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockRejectedValue(
          new Error(
            `upstream failure ${publishableKey} https://user:password@production-project.supabase.co`,
          ),
        ),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body).toEqual({ status: "not_ready", service: "sigs-web" });
    expect(JSON.stringify(body)).not.toContain(publishableKey);
    expect(JSON.stringify(body)).not.toContain("password");
    expect(JSON.stringify(body)).not.toContain("production-project");
  });

  it("does not report ready for a local production-mode process using production Supabase config", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toMatchObject({
      status: "not_ready",
      checks: { supabaseConfiguration: "invalid" },
    });
  });

  it("does not follow a redirect from a local Supabase Auth health endpoint", async () => {
    let redirectedRequest = false;
    const server = createServer((request, response) => {
      if (request.url === "/auth/v1/health") {
        response.writeHead(302, { location: "/redirect-target" }).end();
        return;
      }

      redirectedRequest = true;
      response.writeHead(200).end();
    });

    let port: number | undefined;
    for (let attempt = 0; attempt < 32 && port === undefined; attempt += 1) {
      const candidatePort = 20_000 + Math.floor(Math.random() * 12_768);
      const listening = once(server, "listening");
      server.listen(candidatePort, "127.0.0.1");
      try {
        await listening;
        port = candidatePort;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EADDRINUSE") {
          throw error;
        }
      }
    }

    if (port === undefined) {
      throw new Error("Could not bind the local Supabase redirect test server");
    }

    try {
      vi.stubEnv("NODE_ENV", "development");
      vi.stubEnv("VERCEL_ENV", "");
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", `http://127.0.0.1:${port}`);
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);

      const response = await GET();
      const body = await response.json();

      expect(response.status).toBe(503);
      expect(body).toEqual({
        status: "not_ready",
        service: "sigs-web",
        checks: {
          supabaseConfiguration: "valid",
          supabaseAuth: "unavailable",
        },
      });
      expect(redirectedRequest).toBe(false);
    } finally {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  });
});
