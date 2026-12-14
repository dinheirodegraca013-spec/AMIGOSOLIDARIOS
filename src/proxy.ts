import { type NextRequest, NextResponse } from "next/server";
import {
  buildCspHeader,
  type CspDeploymentTarget,
  getCspDeploymentTarget,
} from "./lib/security/csp";
import { readSupabasePublicConfig } from "./lib/supabase/config";
import { createSupabaseProxyClient } from "./lib/supabase/proxy";

function readProxyAuthConfig(target: CspDeploymentTarget) {
  try {
    return readSupabasePublicConfig(
      {
        NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      },
      target,
    );
  } catch {
    // Keep rendering public pages and health endpoints without Supabase Auth.
    return undefined;
  }
}

function hasSupabaseSessionCookie(request: NextRequest, supabaseUrl: string) {
  let storageKey: string;
  try {
    const projectRef = new URL(supabaseUrl).hostname.split(".")[0];
    if (!projectRef) return true;
    // Supabase-js derives this default key from the URL; server.ts does not override it.
    storageKey = `sb-${projectRef}-auth-token`;
  } catch {
    // Preserve the previous verification behavior if the URL is unexpected.
    return true;
  }

  return request.cookies.getAll().some(({ name }) => {
    if (name === storageKey) return true;
    if (!name.startsWith(`${storageKey}.`)) return false;
    return /^(0|[1-9]\d*)$/.test(name.slice(storageKey.length + 1));
  });
}

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const target = getCspDeploymentTarget(
    process.env.NODE_ENV,
    process.env.VERCEL_ENV,
  );
  const authConfig = readProxyAuthConfig(target);
  const auth =
    authConfig &&
    !request.nextUrl.pathname.startsWith("/api/auth/") &&
    hasSupabaseSessionCookie(request, authConfig.url)
      ? createSupabaseProxyClient(request, authConfig, target)
      : undefined;
  let shouldDisableCache = false;
  if (auth) {
    try {
      const { data, error } = await auth.client.auth.getClaims();
      shouldDisableCache = Boolean(data?.claims || error);
    } catch {
      // Auth could not verify the session. Protected routes check identity independently.
      shouldDisableCache = true;
    }
  }
  const csp = buildCspHeader(nonce, target, authConfig?.url);
  // Clone headers after refresh so rendering receives the current cookies.
  const requestHeaders = new Headers(request.headers);

  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  const isPrivateAuthResponse =
    request.nextUrl.pathname === "/workspace" ||
    request.nextUrl.pathname === "/mfa" ||
    request.nextUrl.pathname === "/update-password" ||
    request.nextUrl.pathname.startsWith("/api/auth/");
  if (shouldDisableCache || isPrivateAuthResponse) {
    response.headers.set("Cache-Control", "private, no-store");
  }
  auth?.applyResponseCookies(response);

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
