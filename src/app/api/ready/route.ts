import { getApprovedSyntheticUserEmail } from "../../../lib/auth/synthetic-user";
import { getCspDeploymentTarget } from "../../../lib/security/csp";
import { readSupabasePublicConfig } from "../../../lib/supabase/config";

type ReadinessStatus = "ready" | "not_ready";

function readinessResponse(
  target: ReturnType<typeof getCspDeploymentTarget>,
  status: ReadinessStatus,
  checks: Record<string, string>,
) {
  const body =
    target === "production"
      ? { status, service: "sigs-web" }
      : { status, service: "sigs-web", checks };

  return Response.json(body, {
    status: status === "ready" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET() {
  const target = getCspDeploymentTarget(
    process.env.NODE_ENV,
    process.env.VERCEL_ENV,
  );

  let config: ReturnType<typeof readSupabasePublicConfig>;
  try {
    config = readSupabasePublicConfig(
      {
        NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      },
      target,
    );
  } catch {
    return readinessResponse(target, "not_ready", {
      supabaseConfiguration: "invalid",
    });
  }

  const readinessDeadline = AbortSignal.timeout(8_000);

  try {
    const authHealth = await fetch(`${config.url}/auth/v1/health`, {
      method: "GET",
      headers: { apikey: config.publishableKey },
      cache: "no-store",
      redirect: "error",
      signal: readinessDeadline,
    });

    if (!authHealth.ok) {
      throw new Error("Supabase Auth health check failed");
    }

    let supabaseRestReachable = false;
    try {
      const restHealth = await fetch(
        `${config.url}/rest/v1/__sigs_readiness_probe?select=id&limit=0`,
        {
          method: "GET",
          headers: {
            apikey: config.publishableKey,
          },
          cache: "no-store",
          redirect: "error",
          signal: readinessDeadline,
        },
      );
      // PostgREST's expected 404 for this deliberately nonexistent relation
      // proves the gateway answered without reading or exposing application data.
      supabaseRestReachable = restHealth.ok || restHealth.status === 404;
      await restHealth.body?.cancel();
    } catch {
      supabaseRestReachable = false;
    }

    if (!supabaseRestReachable) {
      return readinessResponse(target, "not_ready", {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "unavailable",
      });
    }

    let settings: unknown;
    try {
      const authSettings = await fetch(`${config.url}/auth/v1/settings`, {
        method: "GET",
        headers: { apikey: config.publishableKey },
        cache: "no-store",
        redirect: "error",
        signal: readinessDeadline,
      });

      if (!authSettings.ok) {
        throw new Error("Supabase Auth settings check failed");
      }

      settings = await authSettings.json();
    } catch {
      return readinessResponse(target, "not_ready", {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "unverified",
      });
    }

    const disableSignup =
      typeof settings === "object" &&
      settings !== null &&
      "disable_signup" in settings &&
      typeof settings.disable_signup === "boolean"
        ? settings.disable_signup
        : undefined;
    const emailPasswordEnabled =
      typeof settings === "object" &&
      settings !== null &&
      "external" in settings &&
      typeof settings.external === "object" &&
      settings.external !== null &&
      "email" in settings.external &&
      typeof settings.external.email === "boolean"
        ? settings.external.email
        : undefined;
    const syntheticAuthAllowlist = getApprovedSyntheticUserEmail()
      ? "configured"
      : "unconfigured";

    if (disableSignup === undefined) {
      return readinessResponse(target, "not_ready", {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "unverified",
      });
    }

    if (!disableSignup) {
      return readinessResponse(target, "not_ready", {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "enabled",
        syntheticAuthAllowlist,
      });
    }

    if (syntheticAuthAllowlist === "unconfigured") {
      return readinessResponse(target, "not_ready", {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "disabled",
        syntheticAuthAllowlist,
      });
    }

    if (emailPasswordEnabled !== true) {
      return readinessResponse(target, "not_ready", {
        supabaseConfiguration: "valid",
        supabaseAuth: "reachable",
        supabaseRest: "reachable",
        publicSignupPolicy: "disabled",
        syntheticAuthAllowlist,
        emailPasswordAuth:
          emailPasswordEnabled === false ? "disabled" : "unverified",
      });
    }

    return readinessResponse(target, "ready", {
      supabaseConfiguration: "valid",
      supabaseAuth: "reachable",
      supabaseRest: "reachable",
      publicSignupPolicy: "disabled",
      syntheticAuthAllowlist,
    });
  } catch {
    return readinessResponse(target, "not_ready", {
      supabaseConfiguration: "valid",
      supabaseAuth: "unavailable",
    });
  }
}
