export type CspDeploymentTarget =
  | "development"
  | "preview"
  | "production"
  | "unclassified";

export function getCspDeploymentTarget(
  nodeEnvironment: string | undefined,
  vercelEnvironment: string | undefined,
): CspDeploymentTarget {
  if (vercelEnvironment === "production") return "production";
  if (vercelEnvironment === "preview") return "preview";
  if (vercelEnvironment === "development") {
    return nodeEnvironment === "development" ? "development" : "unclassified";
  }
  if (vercelEnvironment) return "unclassified";
  return nodeEnvironment === "development" ? "development" : "unclassified";
}

function normalizeSupabaseOrigin(
  origin: string | undefined,
  target: CspDeploymentTarget,
): string | undefined {
  if (!origin || target === "unclassified") return undefined;

  try {
    const parsed = new URL(origin);
    const isLocalNativeStack =
      target === "development" &&
      parsed.protocol === "http:" &&
      parsed.hostname === "127.0.0.1" &&
      Number(parsed.port) >= 20000 &&
      Number(parsed.port) <= 32767;
    const isHttpsOrigin = parsed.protocol === "https:" && parsed.port === "";

    if (
      (!isHttpsOrigin && !isLocalNativeStack) ||
      parsed.username !== "" ||
      parsed.password !== "" ||
      parsed.pathname !== "/" ||
      parsed.search !== "" ||
      parsed.hash !== "" ||
      parsed.origin !== origin
    ) {
      return undefined;
    }

    return parsed.origin;
  } catch {
    return undefined;
  }
}

export function buildCspHeader(
  nonce: string,
  target: CspDeploymentTarget,
  supabaseOrigin?: string,
): string {
  const isDevelopment = target === "development";
  const allowedSupabaseOrigin = normalizeSupabaseOrigin(supabaseOrigin, target);
  const connectSources = [
    "'self'",
    ...(allowedSupabaseOrigin ? [allowedSupabaseOrigin] : []),
    ...(isDevelopment ? ["ws://127.0.0.1:*"] : []),
  ];

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDevelopment ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}'`,
    ...(isDevelopment
      ? [
          "style-src-attr 'unsafe-inline'",
          "style-src-elem 'self' 'unsafe-inline'",
        ]
      : []),
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    `connect-src ${connectSources.join(" ")}`,
    "media-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(!isDevelopment ? ["upgrade-insecure-requests"] : []),
  ];

  return directives.join("; ");
}
