import { type NextRequest, NextResponse } from "next/server";
import { getCspDeploymentTarget } from "../security/csp";
import { getAuthPostOrigins } from "./redirects";

export const authJsonBodyLimitBytes = 32 * 1024;

export type AuthJsonResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413 };

export async function readAuthJson(
  request: Request,
  maxBytes = authJsonBodyLimitBytes,
): Promise<AuthJsonResult> {
  if (
    !Number.isSafeInteger(maxBytes) ||
    maxBytes < 1 ||
    maxBytes > authJsonBodyLimitBytes
  )
    return { ok: false, status: 400 };

  const declaredLength = request.headers.get("content-length");
  if (
    declaredLength &&
    /^\d+$/.test(declaredLength) &&
    Number(declaredLength) > maxBytes
  ) {
    try {
      await request.body?.cancel();
    } catch {
      // Reject the request even if the body stream cannot be cancelled.
    }
    return { ok: false, status: 413 };
  }

  if (!request.body) return { ok: false, status: 400 };
  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxBytes);
  let size = 0;
  let emptyChunks = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength === 0) {
        emptyChunks += 1;
        if (emptyChunks <= 32) continue;
        try {
          await reader.cancel();
        } catch {
          // Preserve the invalid-stream rejection when cancellation fails.
        }
        return { ok: false, status: 400 };
      }
      if (value.byteLength > maxBytes - size) {
        try {
          await reader.cancel();
        } catch {
          // Preserve the size rejection when cancellation is unavailable.
        }
        return { ok: false, status: 413 };
      }
      emptyChunks = 0;
      bytes.set(value, size);
      size += value.byteLength;
    }

    return {
      ok: true,
      value: JSON.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(
          bytes.subarray(0, size),
        ),
      ),
    };
  } catch {
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }
}

export function isAllowedAuthPost(request: NextRequest): boolean {
  try {
    const target = getCspDeploymentTarget(
      process.env.NODE_ENV,
      process.env.VERCEL_ENV,
    );
    const origins = getAuthPostOrigins(target, process.env);
    return (
      origins.some(
        (origin) =>
          request.headers.get("origin") === origin &&
          hasAuthRequestOrigin(request, origin),
      ) && request.headers.get("sec-fetch-site") !== "cross-site"
    );
  } catch {
    return false;
  }
}

export function isAllowedAuthSameOriginRead(request: NextRequest): boolean {
  try {
    if (request.headers.get("sec-fetch-site") !== "same-origin") return false;

    const target = getCspDeploymentTarget(
      process.env.NODE_ENV,
      process.env.VERCEL_ENV,
    );
    const origins = getAuthPostOrigins(target, process.env);
    const requestOrigin = request.nextUrl.origin;
    const headerOrigin = request.headers.get("origin");

    return origins.some(
      (origin) =>
        requestOrigin === origin &&
        hasAuthRequestOrigin(request, origin) &&
        (headerOrigin === null || headerOrigin === origin),
    );
  } catch {
    return false;
  }
}

export function isAllowedAuthPostTransport(request: NextRequest): boolean {
  if (request.nextUrl.protocol === "https:") return true;

  try {
    const target = getCspDeploymentTarget(
      process.env.NODE_ENV,
      process.env.VERCEL_ENV,
    );
    if (target !== "development" || request.nextUrl.protocol !== "http:")
      return false;

    const localOrigin = new URL(getAuthPostOrigins(target, process.env)[0]);
    if (
      localOrigin.protocol !== "http:" ||
      localOrigin.hostname !== "127.0.0.1"
    )
      return false;
    localOrigin.hostname = "localhost";
    return (
      request.nextUrl.origin === localOrigin.origin &&
      request.headers.get("host") === "127.0.0.1:3000"
    );
  } catch {
    return false;
  }
}

export function hasAuthRequestOrigin(request: NextRequest, origin: string) {
  // NextURL normalizes loopback hostnames to localhost internally.
  const target = new URL(origin);
  if (target.hostname === "127.0.0.1") target.hostname = "localhost";
  return (
    request.nextUrl.origin === target.origin &&
    request.headers.get("host") === new URL(origin).host
  );
}

export function authResponse<T extends { ok: boolean }>(
  status: number,
  body: T,
  source?: NextResponse,
) {
  const response = NextResponse.json(body, { status });
  if (source) {
    source.headers.forEach((value, name) => {
      if (name.toLowerCase() !== "set-cookie")
        response.headers.set(name, value);
    });
    for (const cookie of source.cookies.getAll()) response.cookies.set(cookie);
  }
  applyPrivateAuthCache(response);
  return response;
}

export function applyPrivateAuthCache(response: NextResponse) {
  const cacheControl = response.headers.get("Cache-Control");
  const directives = cacheControl
    ? cacheControl.split(",").map((s) => s.trim())
    : [];
  for (const required of ["private", "no-store"]) {
    if (!directives.some((directive) => directive.toLowerCase() === required)) {
      directives.push(required);
    }
  }
  response.headers.set("Cache-Control", directives.join(", "));
}
