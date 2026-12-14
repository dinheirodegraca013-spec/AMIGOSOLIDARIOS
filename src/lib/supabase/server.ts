import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import {
  type CspDeploymentTarget,
  getCspDeploymentTarget,
} from "../security/csp";
import { readSupabasePublicConfig } from "./config";
import { writeSupabaseResponseCookies } from "./proxy";

function readServerAuthConfig(target: CspDeploymentTarget) {
  return readSupabasePublicConfig(
    {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    },
    target,
  );
}

export async function createSupabaseServerComponentClient() {
  const config = readServerAuthConfig(
    getCspDeploymentTarget(process.env.NODE_ENV, process.env.VERCEL_ENV),
  );
  const cookieStore = await cookies();

  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll() {
        // The Proxy refreshes sessions before Server Components render.
      },
    },
  });
}

export async function createSupabaseServerActionClient() {
  const target = getCspDeploymentTarget(
    process.env.NODE_ENV,
    process.env.VERCEL_ENV,
  );
  const config = readServerAuthConfig(target);
  const cookieStore = await cookies();
  const secure = target === "preview" || target === "production";

  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookies) {
        // Next Server Actions can write cookies, but not arbitrary response headers.
        // Flows that must forward Cache-Control/Expires/Pragma use the Proxy or a Route Handler.
        for (const { name, value, options } of cookies) {
          cookieStore.set(name, value, {
            ...options,
            domain: undefined,
            httpOnly: true,
            path: "/",
            sameSite: "lax",
            secure,
          });
        }
      },
    },
  });
}

export function createSupabaseRouteHandlerClient(
  request: NextRequest,
  response: NextResponse,
  recovery?: { fetch: typeof fetch },
) {
  const target = getCspDeploymentTarget(
    process.env.NODE_ENV,
    process.env.VERCEL_ENV,
  );
  const config = readServerAuthConfig(target);
  response.headers.set("Cache-Control", "private, no-store");

  return createServerClient(config.url, config.publishableKey, {
    global: recovery,
    auth: recovery
      ? { experimental: { appendPkceFlowIdToRedirects: true } }
      : undefined,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies, headers) {
        writeSupabaseResponseCookies(
          request,
          response,
          target,
          cookies,
          new Headers(headers),
        );
      },
    },
  });
}
