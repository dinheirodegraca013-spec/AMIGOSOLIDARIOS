import type { CspDeploymentTarget } from "../security/csp";

// The known Production host remains closed until application traffic is approved.
const APPROVED_PRODUCTION_PROJECT_HOST: string | null = null;
const KNOWN_PRODUCTION_PROJECT_HOST = "ephujmowttoqckmlizpm.supabase.co";

export type SupabaseProjectHosts = {
  development: string | null;
  production: string | null;
};

function readApprovedProjectHosts(): SupabaseProjectHosts {
  // Hostnames are public configuration, not credentials. NEXT_PUBLIC_ is needed
  // because the same allowlist is evaluated by the browser and server bundles.
  return {
    development:
      process.env.NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST?.trim() || null,
    production:
      APPROVED_PRODUCTION_PROJECT_HOST &&
      process.env.NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST?.trim() ===
        APPROVED_PRODUCTION_PROJECT_HOST
        ? APPROVED_PRODUCTION_PROJECT_HOST
        : null,
  };
}

export type SupabasePublicConfig = {
  url: string;
  publishableKey: string;
};

export function readSupabaseConnectOrigin(
  environment: Record<string, string | undefined>,
  target: CspDeploymentTarget,
  projectHosts: SupabaseProjectHosts = readApprovedProjectHosts(),
): string | undefined {
  try {
    return readSupabasePublicConfig(environment, target, projectHosts).url;
  } catch {
    // An unset/unconfirmed project must keep the browser CSP closed by default.
    return undefined;
  }
}

function readJwtRole(value: string): string | undefined {
  const segments = value.split(".");
  if (
    segments.length !== 3 ||
    segments.some(
      (segment) => segment === "" || !/^[A-Za-z0-9_-]+$/.test(segment),
    )
  ) {
    return undefined;
  }

  const payload = segments[1];

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const parsed: unknown = JSON.parse(atob(padded));
    if (typeof parsed !== "object" || parsed === null || !("role" in parsed)) {
      return undefined;
    }
    return typeof parsed.role === "string" ? parsed.role : undefined;
  } catch {
    return undefined;
  }
}

function isPrivilegedKey(value: string): boolean {
  return (
    value.startsWith("sb_secret_") || readJwtRole(value) === "service_role"
  );
}

function isPublicKey(value: string): boolean {
  return (
    /^sb_publishable_[A-Za-z0-9_-]{22}_[A-Za-z0-9_-]{8}$/.test(value) ||
    readJwtRole(value) === "anon"
  );
}

export function readSupabasePublicConfig(
  environment: Record<string, string | undefined>,
  target: CspDeploymentTarget,
  projectHosts: SupabaseProjectHosts = readApprovedProjectHosts(),
): SupabasePublicConfig {
  if (
    target !== "development" &&
    target !== "preview" &&
    target !== "production"
  ) {
    throw new Error("Alvo Supabase ausente ou inválido");
  }

  const rawUrl = environment.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!rawUrl || !publishableKey) {
    throw new Error("Configuração pública do Supabase incompleta");
  }

  const environmentName =
    target === "production" ? "produção" : "desenvolvimento";

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new Error(
      `URL do Supabase não corresponde ao projeto de ${environmentName}`,
    );
  }

  const rawLocalAuthority = /^http:\/\/([^/?#]*)/i.exec(rawUrl)?.[1];
  const hasExactLocalAuthority =
    rawLocalAuthority === `127.0.0.1:${parsedUrl.port}`;
  const isLocalNativeStack =
    target === "development" &&
    parsedUrl.protocol === "http:" &&
    parsedUrl.hostname === "127.0.0.1" &&
    hasExactLocalAuthority &&
    Number(parsedUrl.port) >= 20000 &&
    Number(parsedUrl.port) <= 32767;
  const isHttpsOrigin =
    parsedUrl.protocol === "https:" && parsedUrl.port === "";

  if (
    (!isHttpsOrigin && !isLocalNativeStack) ||
    parsedUrl.username !== "" ||
    parsedUrl.password !== "" ||
    parsedUrl.pathname !== "/" ||
    parsedUrl.search !== "" ||
    parsedUrl.hash !== ""
  ) {
    throw new Error(
      `URL do Supabase não corresponde ao projeto de ${environmentName}`,
    );
  }

  if (isPrivilegedKey(publishableKey)) {
    throw new Error("A chave configurada não pode ser privilegiada");
  }

  if (!isPublicKey(publishableKey)) {
    throw new Error("Chave pública do Supabase inválida");
  }

  if (isLocalNativeStack) {
    return { url: parsedUrl.origin, publishableKey };
  }

  if (
    target !== "production" &&
    parsedUrl.hostname === KNOWN_PRODUCTION_PROJECT_HOST
  ) {
    throw new Error(
      "O projeto Supabase Production não pode ser usado em desenvolvimento",
    );
  }

  if (
    projectHosts.development &&
    projectHosts.production &&
    projectHosts.development === projectHosts.production
  ) {
    throw new Error(
      "Ambientes Supabase de desenvolvimento e produção devem ser separados",
    );
  }

  const approvedHost =
    target === "production"
      ? projectHosts.production
      : projectHosts.development;

  if (!approvedHost) {
    throw new Error(
      `Projeto Supabase de ${environmentName} ainda não confirmado`,
    );
  }

  if (parsedUrl.hostname !== approvedHost) {
    throw new Error(
      `URL do Supabase não corresponde ao projeto de ${environmentName}`,
    );
  }

  return { url: parsedUrl.origin, publishableKey };
}
