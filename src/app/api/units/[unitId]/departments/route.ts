import { randomUUID } from "node:crypto";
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

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type RouteContext = { params: Promise<{ unitId: string }> };
type DepartmentStatus = "active" | "inactive";
type DepartmentRow = {
  id: string;
  name: string;
  status: DepartmentStatus;
  version: number;
};

const permissions = {
  read: "institution.departments.read",
  create: "institution.departments.create",
  metadata: "institution.departments.metadata.update",
  status: "institution.departments.status.update",
} as const;

function parseUuid(value: string): string | null {
  return uuidPattern.test(value) ? value.toLowerCase() : null;
}

function isDepartmentRow(value: unknown): value is DepartmentRow {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    uuidPattern.test(row.id) &&
    typeof row.name === "string" &&
    (row.status === "active" || row.status === "inactive") &&
    Number.isSafeInteger(row.version) &&
    (row.version as number) > 0
  );
}

function parseName(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 && value === value.trim()
    ? value
    : null;
}

function parseCreate(value: unknown): { name: string } | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const input = value as Record<string, unknown>;
  if (Object.keys(input).length !== 1 || !Object.hasOwn(input, "name"))
    return null;
  const name = parseName(input.name);
  return name ? { name } : null;
}

async function resolveCapability(
  client: Parameters<typeof resolveCurrentUserAuthorizationWithClient>[0],
  permissionCode: string,
  unitId: string,
) {
  return resolveCurrentUserAuthorizationWithClient(client, {
    permissionCode,
    scope: { type: "unit", unitId },
  });
}

async function requireActiveUnit(
  client: Parameters<typeof resolveCurrentUserAuthorizationWithClient>[0],
  unitId: string,
  response: NextResponse,
) {
  const { data, error } = await client
    .from("units")
    .select("id")
    .eq("id", unitId)
    .eq("status", "active")
    .maybeSingle();
  if (error) return authResponse(503, { ok: false }, response);
  if (!data) return authResponse(404, { ok: false }, response);
  return null;
}

export async function GET(request: NextRequest, context: RouteContext) {
  if (!isAllowedAuthSameOriginRead(request))
    return authResponse(403, { ok: false });
  let response: NextResponse | undefined;
  try {
    const unitId = parseUuid((await context.params).unitId);
    if (!unitId) return authResponse(400, { ok: false });
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);

    const [reader, creator, metadataEditor, statusEditor] = await Promise.all(
      [
        permissions.read,
        permissions.create,
        permissions.metadata,
        permissions.status,
      ].map((permission) => resolveCapability(client, permission, unitId)),
    );
    const canRead = Boolean(reader);
    const canCreate = Boolean(creator);
    const canUpdateMetadata = Boolean(metadataEditor);
    const canUpdateStatus = Boolean(statusEditor);
    const canManage = canUpdateMetadata || canUpdateStatus;
    if (!canRead && !canCreate && !canManage)
      return authResponse(403, { ok: false }, response);

    const unitFailure = await requireActiveUnit(client, unitId, response);
    if (unitFailure) return unitFailure;
    if (!canRead && !canManage)
      return authResponse(
        200,
        {
          ok: true,
          canRead,
          canCreate,
          canUpdateMetadata,
          canUpdateStatus,
          items: [],
        },
        response,
      );
    let query = client
      .from("departments")
      .select("id,name,status,version")
      .eq("unit_id", unitId);
    if (!canManage) query = query.eq("status", "active");
    const { data, error } = await query
      .order("name", { ascending: true })
      .order("id", { ascending: true });
    if (error || !Array.isArray(data) || !data.every(isDepartmentRow))
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      {
        ok: true,
        canRead,
        canCreate,
        canUpdateMetadata,
        canUpdateStatus,
        items: data,
      },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  if (!isAllowedAuthPost(request) || !isAllowedAuthPostTransport(request))
    return authResponse(403, { ok: false });
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? "",
    )
  )
    return authResponse(400, { ok: false });
  const unitId = parseUuid((await context.params).unitId);
  if (!unitId) return authResponse(400, { ok: false });
  const parsed = await readAuthJson(request, 4096);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const input = parseCreate(parsed.value);
  if (!input) return authResponse(400, { ok: false });

  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);
    const principal = await resolveCapability(
      client,
      permissions.create,
      unitId,
    );
    if (!principal) return authResponse(403, { ok: false }, response);
    const unitFailure = await requireActiveUnit(client, unitId, response);
    if (unitFailure) return unitFailure;

    const id = randomUUID();
    const { data, error } = await client
      .from("departments")
      .insert({
        id,
        unit_id: unitId,
        ...input,
        created_by: principal.subjectId,
        updated_by: principal.subjectId,
      })
      .select("id,version")
      .maybeSingle();
    if (error) return authResponse(503, { ok: false }, response);
    if (
      typeof data?.id !== "string" ||
      data.id.toLowerCase() !== id ||
      !uuidPattern.test(data.id) ||
      !Number.isSafeInteger(data.version) ||
      data.version < 1
    )
      return authResponse(503, { ok: false }, response);
    return authResponse(
      201,
      { ok: true, departmentId: id, version: data.version },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
