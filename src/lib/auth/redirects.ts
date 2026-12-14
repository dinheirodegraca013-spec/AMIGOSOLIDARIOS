import type { CspDeploymentTarget } from "../security/csp";

export function getAuthRedirectOrigin(
  target: CspDeploymentTarget,
  environment: Record<string, string | undefined>,
): string {
  if (target === "development") return "http://127.0.0.1:3000";
  const host = environment.VERCEL_URL;
  if (
    target === "preview" &&
    host &&
    /^amigosolidariosofc-[a-z0-9]+-dinheirodegraca013-specs-projects\.vercel\.app$/.test(
      host,
    )
  )
    return `https://${host}`;
  throw new Error("Auth environment unavailable");
}

export function getAuthPostOrigins(
  target: CspDeploymentTarget,
  environment: Record<string, string | undefined>,
): string[] {
  const deploymentOrigin = getAuthRedirectOrigin(target, environment);
  if (target !== "preview") return [deploymentOrigin];
  // VERCEL_URL is deployment-specific; this project also serves this stable staging alias.
  return [
    deploymentOrigin,
    "https://amigosolidariosofc-dinheirodegraca013-specs-projects.vercel.app",
  ];
}

export const authCallbackPath = "/auth/callback";
export const updatePasswordPath = "/update-password";

type RecoveryCallback =
  | { kind: "pkce"; code: string; flowId: string | null }
  | { kind: "otp"; tokenHash: string };

export function parseRecoveryCallback(
  params: URLSearchParams,
): RecoveryCallback | undefined {
  const keys = new Set(["next", "code", "sb_flow_id", "token_hash", "type"]);
  for (const name of params.keys()) {
    if (!keys.has(name) || params.getAll(name).length !== 1) return undefined;
  }
  const next = params.get("next");
  if (next !== null && next !== updatePasswordPath) return undefined;

  const type = params.get("type");
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const flowId = params.get("sb_flow_id");
  const credentialPattern = /^[A-Za-z0-9_-]{1,512}$/;
  if (
    code !== null &&
    tokenHash === null &&
    type === null &&
    credentialPattern.test(code) &&
    (flowId === null || /^[A-Za-z0-9_-]{8,64}$/.test(flowId))
  ) {
    return { kind: "pkce", code, flowId };
  }
  if (
    tokenHash !== null &&
    code === null &&
    flowId === null &&
    type === "recovery" &&
    credentialPattern.test(tokenHash)
  ) {
    return { kind: "otp", tokenHash };
  }
}
