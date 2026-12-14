import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  isAllowedAuthSameOriginRead,
  readAuthJson,
} from "../../../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../../../lib/authz/authorization-resolver";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

export type RouteContext = {
  params: Promise<{ unitId: string; requestId?: string }>;
};
export type RouteClient = ReturnType<typeof createSupabaseRouteHandlerClient>;
export const validUuid = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
export { authResponse };

export function authJson(request: NextRequest) {
  return readAuthJson(request, 2048);
}

export function jsonContentType(request: NextRequest): boolean {
  return /^application\/json(?:\s*;|$)/i.test(
    request.headers.get("content-type") ?? "",
  );
}

export function exactObject(
  value: unknown,
  keys: readonly string[],
): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const actual = Object.keys(value);
  return (
    actual.length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
}

export function dbFailure(
  error: unknown,
  response: NextResponse,
): NextResponse {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  if (code === "23514")
    return authResponse(422, { ok: false, code: "invalid_request" }, response);
  if (code === "P0002") return authResponse(404, { ok: false }, response);
  if (code === "42501") return authResponse(403, { ok: false }, response);
  return authResponse(503, { ok: false }, response);
}

export async function authorizeRequests(
  request: NextRequest,
  unitId: string,
  mode: "read" | "write",
): Promise<
  { client: RouteClient; response: NextResponse } | { denied: NextResponse }
> {
  if (
    mode === "read"
      ? !isAllowedAuthSameOriginRead(request)
      : !isAllowedAuthPost(request) || !isAllowedAuthPostTransport(request)
  )
    return { denied: authResponse(403, { ok: false }) };
  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return { denied: authResponse(403, { ok: false }, response) };
    const identity = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    const capability = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode:
        mode === "read" ? "requests.records.read" : "requests.records.manage",
      scope: { type: "unit", unitId },
    });
    if (!identity || !capability)
      return { denied: authResponse(403, { ok: false }, response) };
    return { client, response };
  } catch {
    return { denied: authResponse(503, { ok: false }, response) };
  }
}
