import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import type { CspDeploymentTarget } from "../security/csp";
import type { SupabasePublicConfig } from "./config";

type SupabaseCookieWrites = Parameters<SetAllCookies>[0];

export function writeSupabaseResponseCookies(
  request: NextRequest,
  response: NextResponse,
  target: CspDeploymentTarget,
  cookies: SupabaseCookieWrites,
  headers: Headers,
) {
  const secure =
    request.nextUrl.protocol === "https:" ||
    target === "preview" ||
    target === "production";

  for (const { name, value, options } of cookies) {
    response.cookies.set(name, value, {
      ...options,
      domain: undefined,
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure,
    });
  }
  headers.forEach((value, name) => {
    response.headers.set(name, value);
  });
}

export function createSupabaseProxyClient(
  request: NextRequest,
  config: SupabasePublicConfig,
  target: CspDeploymentTarget,
) {
  const writes: SupabaseCookieWrites = [];
  const responseHeaders = new Headers();

  const client = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies, headers) {
        for (const { name, value, options } of cookies) {
          if (options.maxAge === 0) {
            request.cookies.delete(name);
          } else {
            request.cookies.set(name, value);
          }
        }
        writes.push(...cookies);
        for (const [name, value] of Object.entries(headers)) {
          responseHeaders.set(name, value);
        }
      },
    },
  });

  return {
    client,
    applyResponseCookies(response: NextResponse) {
      writeSupabaseResponseCookies(
        request,
        response,
        target,
        writes,
        responseHeaders,
      );
    },
  };
}
