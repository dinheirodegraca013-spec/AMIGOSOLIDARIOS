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
import { isUserInDepartmentWithClient } from "../../../../../lib/authz/department-scope";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

export const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export type RouteClient = ReturnType<typeof createSupabaseRouteHandlerClient>;
export type QueueAccess = {
  client: RouteClient;
  response: NextResponse;
  canManage: boolean;
};
export type RouteContext = {
  params: Promise<{ unitId: string; caseId?: string }>;
};

export function validUuid(value: unknown): value is string {
  return typeof value === "string" && uuidPattern.test(value);
}

export function parseJson(request: Request, maxBytes = 4096) {
  return readAuthJson(request, maxBytes);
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

export function jsonContentType(request: NextRequest): boolean {
  return /^application\/json(?:\s*;|$)/i.test(
    request.headers.get("content-type") ?? "",
  );
}

export async function authorizeQueue(
  request: NextRequest,
  unitId: string,
  departmentId: string,
  mode: "read" | "write",
): Promise<{ access: QueueAccess } | { denied: NextResponse }> {
  if (
    mode === "read"
      ? !isAllowedAuthSameOriginRead(request)
      : !isAllowedAuthPost(request) || !isAllowedAuthPostTransport(request)
  ) {
    return { denied: authResponse(403, { ok: false }) };
  }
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
        mode === "read" ? "queue.entries.read" : "queue.entries.manage",
      scope: { type: "unit", unitId },
    });
    const canManage =
      mode === "write" ||
      Boolean(
        identity &&
          (await resolveCurrentUserAuthorizationWithClient(client, {
            permissionCode: "queue.entries.manage",
            scope: { type: "unit", unitId },
          })),
      );
    if (!identity || !capability)
      return { denied: authResponse(403, { ok: false }, response) };
    if (!(await isUserInDepartmentWithClient(client, unitId, departmentId)))
      return { denied: authResponse(404, { ok: false }, response) };
    return { access: { client, response, canManage } };
  } catch {
    return { denied: authResponse(503, { ok: false }, response) };
  }
}

export function dbFailure(error: unknown, source?: NextResponse): NextResponse {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  if (code === "40001") {
    const detail =
      typeof error === "object" && error !== null && "details" in error
        ? String((error as { details: unknown }).details ?? "")
        : "";
    const currentVersion = Number(detail);
    return authResponse(
      409,
      {
        ok: false,
        conflict: true,
        ...(Number.isSafeInteger(currentVersion) && currentVersion > 0
          ? { currentVersion }
          : {}),
      },
      source,
    );
  }
  if (code === "23514")
    return authResponse(422, { ok: false, code: "invalid_transition" }, source);
  if (code === "P0002") return authResponse(404, { ok: false }, source);
  if (code === "42501") return authResponse(403, { ok: false }, source);
  return authResponse(503, { ok: false }, source);
}

export { authResponse };
