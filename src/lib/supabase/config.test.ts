import { afterEach, describe, expect, it, vi } from "vitest";
import type { CspDeploymentTarget } from "../security/csp";
import { createSupabaseBrowserClient } from "./browser";
import * as supabaseConfig from "./config";
import { readSupabasePublicConfig, type SupabaseProjectHosts } from "./config";

const syntheticPublishableKey = [
  "sb",
  "publishable",
  "abcdefghijklmnopqrstuv",
  "12345678",
].join("_");

const validEnvironment = {
  NEXT_PUBLIC_SUPABASE_URL: "https://development-project.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: syntheticPublishableKey,
};
const localStackEnvironment = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:31880",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: syntheticPublishableKey,
};

function getConnectOriginResolver() {
  expect(supabaseConfig.readSupabaseConnectOrigin).toBeTypeOf("function");
  return supabaseConfig.readSupabaseConnectOrigin as unknown as (
    environment: Record<string, string | undefined>,
    target: CspDeploymentTarget,
    projectHosts?: SupabaseProjectHosts,
  ) => string | undefined;
}

describe("readSupabasePublicConfig", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("keeps development and production Supabase projects separate", () => {
    const projectHosts = {
      development: "development-project.supabase.co",
      production: "production-project.supabase.co",
    };
    const sameProjectHosts = {
      development: "development-project.supabase.co",
      production: "development-project.supabase.co",
    };

    expect(() =>
      readSupabasePublicConfig(validEnvironment, "production", projectHosts),
    ).toThrow("URL do Supabase não corresponde ao projeto de produção");
    expect(() =>
      readSupabasePublicConfig(
        validEnvironment,
        "production",
        sameProjectHosts,
      ),
    ).toThrow(
      "Ambientes Supabase de desenvolvimento e produção devem ser separados",
    );
    expect(
      readSupabasePublicConfig(
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_URL: "https://production-project.supabase.co",
        },
        "production",
        projectHosts,
      ),
    ).toEqual({
      url: "https://production-project.supabase.co",
      publishableKey: validEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    });

    const selectedProductionHost = "production-project.supabase.co";
    expect(
      readSupabasePublicConfig(
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_URL: `https://${selectedProductionHost}`,
        },
        "production",
        {
          development: projectHosts.development,
          production: selectedProductionHost,
        },
      ),
    ).toEqual({
      url: `https://${selectedProductionHost}`,
      publishableKey: validEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    });
  });

  it("blocks production config until a production project is confirmed", () => {
    expect(() =>
      readSupabasePublicConfig(validEnvironment, "production"),
    ).toThrow("Projeto Supabase de produção ainda não confirmado");
  });

  it("does not treat a changed production host variable as an approved project", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST",
      "development-project.supabase.co",
    );

    expect(() =>
      readSupabasePublicConfig(
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_URL: "https://development-project.supabase.co",
        },
        "production",
      ),
    ).toThrow("Projeto Supabase de produção ainda não confirmado");
  });

  it("TC477 uses an exact per-environment host allowlist from public Vercel config", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "development-project.supabase.co",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST",
      "production-project.supabase.co",
    );

    expect(readSupabasePublicConfig(validEnvironment, "preview")).toEqual({
      url: validEnvironment.NEXT_PUBLIC_SUPABASE_URL,
      publishableKey: validEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    });
    expect(() =>
      readSupabasePublicConfig(
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_URL: "https://other-project.supabase.co",
        },
        "preview",
      ),
    ).toThrow("URL do Supabase não corresponde ao projeto de desenvolvimento");
  });

  it("TC478 selects each explicitly approved host only for its matching target", () => {
    const productionHost = "production-project.supabase.co";
    const developmentEnvironment = validEnvironment;
    const productionEnvironment = {
      ...validEnvironment,
      NEXT_PUBLIC_SUPABASE_URL: `https://${productionHost}`,
    };
    const projectHosts = {
      development: "development-project.supabase.co",
      production: productionHost,
    };

    expect(
      readSupabasePublicConfig(developmentEnvironment, "preview", projectHosts)
        .url,
    ).toBe(developmentEnvironment.NEXT_PUBLIC_SUPABASE_URL);
    expect(
      readSupabasePublicConfig(
        productionEnvironment,
        "production",
        projectHosts,
      ).url,
    ).toBe(`https://${productionHost}`);
    expect(() =>
      readSupabasePublicConfig(productionEnvironment, "preview", projectHosts),
    ).toThrow("URL do Supabase não corresponde ao projeto de desenvolvimento");
    const developmentHost = "ephujmowttoqckmlizpm.supabase.co";
    vi.stubEnv("NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST", developmentHost);
    vi.stubEnv("NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST", "");
    const requesterDevelopmentEnvironment = {
      ...validEnvironment,
      NEXT_PUBLIC_SUPABASE_URL: `https://${developmentHost}`,
    };

    expect(() =>
      readSupabasePublicConfig(requesterDevelopmentEnvironment, "preview"),
    ).toThrow(
      "O projeto Supabase Production não pode ser usado em desenvolvimento",
    );
    expect(() =>
      readSupabasePublicConfig(requesterDevelopmentEnvironment, "development"),
    ).toThrow(
      "O projeto Supabase Production não pode ser usado em desenvolvimento",
    );
    expect(() =>
      readSupabasePublicConfig(requesterDevelopmentEnvironment, "production"),
    ).toThrow("Projeto Supabase de produção ainda não confirmado");
  });

  it("requires callers to choose a deployment target explicitly", () => {
    // @ts-expect-error The environment must never default to development.
    expect(() => readSupabasePublicConfig(validEnvironment)).toThrow();
  });

  it("rejects missing or unknown targets at runtime", () => {
    const projectHosts = {
      development: "development-project.supabase.co",
      production: "production-project.supabase.co",
    };

    for (const target of [undefined, "staging"]) {
      expect(() =>
        readSupabasePublicConfig(
          validEnvironment,
          target as unknown as CspDeploymentTarget,
          projectHosts,
        ),
      ).toThrow("Alvo Supabase ausente ou inválido");
    }
  });

  it("reports malformed Supabase URLs for the selected target environment", () => {
    const projectHosts = {
      development: "development-project.supabase.co",
      production: "production-project.supabase.co",
    };

    for (const url of [
      "not-a-url",
      "https://production-project.supabase.co/path",
    ]) {
      expect(() =>
        readSupabasePublicConfig(
          { ...validEnvironment, NEXT_PUBLIC_SUPABASE_URL: url },
          "production",
          projectHosts,
        ),
      ).toThrow("URL do Supabase não corresponde ao projeto de produção");
    }
  });

  it("TC452 blocks a candidate URL until the development project is confirmed", () => {
    expect(() =>
      readSupabasePublicConfig(validEnvironment, "development"),
    ).toThrow("Projeto Supabase de desenvolvimento ainda não confirmado");
  });

  it("accepts the exact loopback Supabase stack URL in local development", () => {
    expect(
      readSupabasePublicConfig(localStackEnvironment, "development"),
    ).toEqual({
      url: "http://127.0.0.1:31880",
      publishableKey: syntheticPublishableKey,
    });
  });

  it.each(["preview", "production"] as const)(
    "rejects the local stack URL in %s",
    (target) => {
      expect(() =>
        readSupabasePublicConfig(localStackEnvironment, target),
      ).toThrow(
        target === "production"
          ? "URL do Supabase não corresponde ao projeto de produção"
          : "URL do Supabase não corresponde ao projeto de desenvolvimento",
      );
    },
  );

  it.each([
    "http://localhost:31880",
    "http://127.1:31880",
    "http://2130706433:31880",
    "http://0x7f000001:31880",
    "http://0177.0.0.1:31880",
    "http://127.0.0.1:031880",
    "http://127.0.0.1:5432",
    "http://127.0.0.1:32768",
    "http://127.0.0.1.evil.example:31880",
    "http://127.0.0.1:31880/path",
    "http://user@127.0.0.1:31880",
  ])("rejects an unsafe loopback Supabase URL: %s", (url) => {
    expect(() =>
      readSupabasePublicConfig(
        { ...localStackEnvironment, NEXT_PUBLIC_SUPABASE_URL: url },
        "development",
      ),
    ).toThrow("URL do Supabase não corresponde ao projeto de desenvolvimento");
  });

  it("TC459 blocks the known Production project from development clients", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL_ENV", "development");
    vi.stubEnv(
      "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
      "ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST", "");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://ephujmowttoqckmlizpm.supabase.co",
    );
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", syntheticPublishableKey);

    expect(() => createSupabaseBrowserClient("development")).toThrow(
      "O projeto Supabase Production não pode ser usado em desenvolvimento",
    );
  });

  it("TC453 fails clearly when either required variable is missing", () => {
    const incompleteEnvironments = [
      {},
      {
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          validEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      },
      { NEXT_PUBLIC_SUPABASE_URL: validEnvironment.NEXT_PUBLIC_SUPABASE_URL },
    ];

    for (const environment of incompleteEnvironments) {
      expect(() =>
        readSupabasePublicConfig(environment, "development"),
      ).toThrow("Configuração pública do Supabase incompleta");
    }
  });

  it("TC454 rejects invalid, insecure, or different project URLs", () => {
    for (const url of [
      "not-a-url",
      "http://ephujmowttoqckmlizpm.supabase.co",
      "https://development-project.supabase.co:8443",
      "https://user:password@development-project.supabase.co",
      "https://development-project.supabase.co/path",
      "https://development-project.supabase.co?query=value",
      "https://development-project.supabase.co#fragment",
    ]) {
      expect(() =>
        readSupabasePublicConfig(
          {
            ...validEnvironment,
            NEXT_PUBLIC_SUPABASE_URL: url,
          },
          "development",
        ),
      ).toThrow(
        "URL do Supabase não corresponde ao projeto de desenvolvimento",
      );
    }

    expect(() =>
      readSupabasePublicConfig(
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_URL: "https://other-project.supabase.co",
        },
        "development",
      ),
    ).toThrow("Projeto Supabase de desenvolvimento ainda não confirmado");
  });

  it("TC455 rejects privileged keys without echoing their value", () => {
    const secret = "sb_secret_never_print_this";

    expect(() =>
      readSupabasePublicConfig(
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: secret,
        },
        "development",
      ),
    ).toThrow("A chave configurada não pode ser privilegiada");
  });

  it("TC456 rejects legacy JWT keys with the service_role claim", () => {
    const payload = btoa(JSON.stringify({ role: "service_role" }))
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");

    expect(() =>
      readSupabasePublicConfig(
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: `header.${payload}.signature`,
        },
        "development",
      ),
    ).toThrow("A chave configurada não pode ser privilegiada");
  });

  it("TC457 rejects malformed keys instead of treating them as public", () => {
    const anonPayload = btoa(JSON.stringify({ role: "anon" }))
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
    const approvedHosts = {
      development: "development-project.supabase.co",
      production: "production-project.supabase.co",
    };

    for (const key of [
      "not-a-publishable-key",
      "sb_publishable_",
      `header.${anonPayload}`,
      `header.${anonPayload}.`,
      `header!.${anonPayload}.signature`,
      `header.${anonPayload}.signature.extra`,
    ]) {
      expect(() =>
        readSupabasePublicConfig(
          {
            ...validEnvironment,
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
          },
          "development",
          approvedHosts,
        ),
      ).toThrow("Chave pública do Supabase inválida");
    }
  });

  it("keeps structurally complete legacy anon JWTs compatible", () => {
    const anonPayload = btoa(JSON.stringify({ role: "anon" }))
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
    const legacyAnonKey = `header.${anonPayload}.signature`;
    const projectHosts = {
      development: "development-project.supabase.co",
      production: "production-project.supabase.co",
    };

    expect(
      readSupabasePublicConfig(
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: legacyAnonKey,
        },
        "development",
        projectHosts,
      ).publishableKey,
    ).toBe(legacyAnonKey);
  });

  it("TC470 enforces the documented opaque publishable-key structure", () => {
    for (const key of [
      "sb_publishable_test_key",
      syntheticPublishableKey.replace("12345678", "short"),
      `${syntheticPublishableKey}!`,
    ]) {
      expect(() =>
        readSupabasePublicConfig(
          {
            ...validEnvironment,
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
          },
          "development",
        ),
      ).toThrow("Chave pública do Supabase inválida");
    }

    expect(() =>
      readSupabasePublicConfig(validEnvironment, "development"),
    ).toThrow("Projeto Supabase de desenvolvimento ainda não confirmado");
  });
});

describe("readSupabaseConnectOrigin", () => {
  it("resolves only the approved production project origin", () => {
    const resolve = getConnectOriginResolver();
    const projectHosts = {
      development: "development-project.supabase.co",
      production: "production-project.supabase.co",
    };
    const productionEnvironment = {
      ...validEnvironment,
      NEXT_PUBLIC_SUPABASE_URL: "https://production-project.supabase.co",
    };

    expect(resolve(productionEnvironment, "production", projectHosts)).toBe(
      "https://production-project.supabase.co",
    );
    expect(
      resolve(validEnvironment, "production", projectHosts),
    ).toBeUndefined();
    expect(resolve(productionEnvironment, "production")).toBeUndefined();
    expect(
      resolve(productionEnvironment, "development", projectHosts),
    ).toBeUndefined();
  });

  it("fails closed for production until its project host is confirmed", () => {
    expect(
      getConnectOriginResolver()(validEnvironment, "production"),
    ).toBeUndefined();
  });

  it("resolves only the native stack loopback origin in local development", () => {
    const resolve = getConnectOriginResolver();

    expect(resolve(localStackEnvironment, "development")).toBe(
      "http://127.0.0.1:31880",
    );
    expect(resolve(localStackEnvironment, "preview")).toBeUndefined();
    expect(resolve(localStackEnvironment, "production")).toBeUndefined();
  });

  it.each(["development", "preview"] as const)(
    "fails closed for missing, invalid, or unconfirmed config in %s",
    (target) => {
      const resolve = getConnectOriginResolver();

      for (const environment of [
        {},
        validEnvironment,
        {
          ...validEnvironment,
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_invalid",
        },
      ]) {
        expect(resolve(environment, target)).toBeUndefined();
      }
    },
  );
});
