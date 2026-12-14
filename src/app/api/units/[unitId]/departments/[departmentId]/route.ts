import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  readAuthJson,
} from "../../../../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../../../../lib/authz/authorization-resolver";
import { createSupabaseRouteHandlerClient } from "../../../../../../lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type RouteContext = {
  params: Promise<{ unitId: string; departmentId: string }>;
};
type Status = "active" | "inactive";
const permission = {
  metadata: "institution.departments.metadata.update",
  status: "institution.departments.status.update",
} as const;

function parseUuid(value: string): string | null {
  return uuidPattern.test(value) ? value.toLowerCase() : null;
}

function parsePatch(value: unknown): {
  version: number;
  update: { name?: string; status?: Status };
} | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const input = value as Record<string, unknown>;
  if (
    !Object.hasOwn(input, "version") ||
    !Number.isSafeInteger(input.version) ||
    (input.version as number) <= 0 ||
    Object.keys(input).some(
      (key) => !["version", "name", "status"].includes(key),
    )
  )
    return null;
  const update: { name?: string; status?: Status } = {};
  if (Object.hasOwn(input, "name")) {
    if (
      typeof input.name !== "string" ||
      !input.name ||
      input.name !== input.name.trim()
    )
      return null;
    update.name = input.name;
  }
  if (Object.hasOwn(input, "status")) {
    if (input.status !== "active" && input.status !== "inactive") return null;
    update.status = input.status;
  }
  return Object.keys(update).length
    ? { version: input.version as number, update }
    : null;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isAllowedAuthPost(request) || !isAllowedAuthPostTransport(request))
    return authResponse(403, { ok: false });
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? "",
    )
  )
    return authResponse(400, { ok: false });
  const params = await context.params;
  const unitId = parseUuid(params.unitId);
  const id = parseUuid(params.departmentId);
  if (!unitId || !id) return authResponse(400, { ok: false });
  const parsed = await readAuthJson(request, 4096);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const input = parsePatch(parsed.value);
  if (!input) return authResponse(400, { ok: false });

  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);
    const needsMetadata = Object.hasOwn(input.update, "name");
    const needsStatus = Object.hasOwn(input.update, "status");
    const [metadataPrincipal, statusPrincipal] = await Promise.all([
      needsMetadata
        ? resolveCurrentUserAuthorizationWithClient(client, {
            permissionCode: permission.metadata,
            scope: { type: "unit", unitId },
          })
        : null,
      needsStatus
        ? resolveCurrentUserAuthorizationWithClient(client, {
            permissionCode: permission.status,
            scope: { type: "unit", unitId },
          })
        : null,
    ]);
    if (
      (needsMetadata && !metadataPrincipal) ||
      (needsStatus && !statusPrincipal)
    )
      return authResponse(403, { ok: false }, response);
    const principal = metadataPrincipal ?? statusPrincipal;
    if (!principal) return authResponse(403, { ok: false }, response);

    const { data: unit, error: unitError } = await client
      .from("units")
      .select("id")
      .eq("id", unitId)
      .eq("status", "active")
      .maybeSingle();
    if (unitError) return authResponse(503, { ok: false }, response);
    if (!unit) return authResponse(404, { ok: false }, response);

    const query = client
      .from("departments")
      .update({ ...input.update, updated_by: principal.subjectId })
      .eq("id", id)
      .eq("unit_id", unitId)
      .eq("version", input.version);
    const { data, error } = await query.select("id,version").maybeSingle();
    if (error) return authResponse(503, { ok: false }, response);
    if (data === null) {
      const { data: current, error: currentError } = await client
        .from("departments")
        .select("id,status,version")
        .eq("id", id)
        .eq("unit_id", unitId)
        .maybeSingle();
      if (currentError) return authResponse(503, { ok: false }, response);
      if (!current) return authResponse(404, { ok: false }, response);
      if (!Number.isSafeInteger(current.version) || current.version <= 0)
        return authResponse(503, { ok: false }, response);
      if (current.version !== input.version)
        return authResponse(
          409,
          { ok: false, conflict: true, currentVersion: current.version },
          response,
        );
      return authResponse(503, { ok: false }, response);
    }
    if (
      typeof data.id !== "string" ||
      !uuidPattern.test(data.id) ||
      data.id.toLowerCase() !== id ||
      !Number.isSafeInteger(data.version) ||
      data.version <= input.version
    )
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      { ok: true, departmentId: id, version: data.version },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
