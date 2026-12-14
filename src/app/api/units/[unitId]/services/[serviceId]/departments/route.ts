import { randomUUID } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../../../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  isAllowedAuthSameOriginRead,
  readAuthJson,
} from "../../../../../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../../../../../lib/authz/authorization-resolver";
import { createSupabaseRouteHandlerClient } from "../../../../../../../lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Context = { params: Promise<{ unitId: string; serviceId: string }> };
type Row = {
  id: string;
  department_id: string;
  assigned_at: string;
  version: number;
};

function parseId(value: string) {
  return uuidPattern.test(value) ? value.toLowerCase() : null;
}

function parseDepartmentId(value: unknown): string | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const input = value as Record<string, unknown>;
  return Object.keys(input).length === 1 &&
    typeof input.departmentId === "string"
    ? parseId(input.departmentId)
    : null;
}

function isRow(value: unknown): value is Row {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    uuidPattern.test(row.id) &&
    typeof row.department_id === "string" &&
    uuidPattern.test(row.department_id) &&
    typeof row.assigned_at === "string" &&
    Number.isSafeInteger(row.version) &&
    (row.version as number) > 0
  );
}

async function authorized(
  client: Parameters<typeof resolveCurrentUserAuthorizationWithClient>[0],
  unitId: string,
  permissionCode: string,
) {
  return resolveCurrentUserAuthorizationWithClient(client, {
    permissionCode,
    scope: { type: "unit", unitId },
  });
}

async function params(context: Context) {
  const values = await context.params;
  const unitId = parseId(values.unitId);
  const serviceId = parseId(values.serviceId);
  return unitId && serviceId ? { unitId, serviceId } : null;
}

export async function GET(request: NextRequest, context: Context) {
  if (!isAllowedAuthSameOriginRead(request))
    return authResponse(403, { ok: false });
  let response: NextResponse | undefined;
  try {
    const ids = await params(context);
    if (!ids) return authResponse(400, { ok: false });
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);
    const reader = await authorized(
      client,
      ids.unitId,
      "config.services.read_active",
    );
    const manager = await authorized(
      client,
      ids.unitId,
      "config.services.manage",
    );
    const departmentManager = await authorized(
      client,
      ids.unitId,
      "config.services.departments.manage",
    );
    const canRead = Boolean(reader);
    const canManage = Boolean(manager);
    if (!canRead && !canManage)
      return authResponse(403, { ok: false }, response);

    const { data: unit, error: unitError } = await client
      .from("units")
      .select("id")
      .eq("id", ids.unitId)
      .eq("status", "active")
      .maybeSingle();
    if (unitError) return authResponse(503, { ok: false }, response);
    if (!unit) return authResponse(404, { ok: false }, response);
    const { data: service, error: serviceError } = await client
      .from("services")
      .select("id,status")
      .eq("id", ids.serviceId)
      .eq("unit_id", ids.unitId)
      .maybeSingle();
    if (serviceError) return authResponse(503, { ok: false }, response);
    if (!service || (!canManage && service.status !== "active"))
      return authResponse(404, { ok: false }, response);
    const { data: departments, error: departmentError } = await client
      .from("departments")
      .select("id,name")
      .eq("unit_id", ids.unitId)
      .eq("status", "active")
      .order("name", { ascending: true })
      .order("id", { ascending: true });
    if (
      departmentError ||
      !Array.isArray(departments) ||
      !departments.every(
        (row) =>
          typeof row?.id === "string" &&
          uuidPattern.test(row.id) &&
          typeof row?.name === "string",
      )
    )
      return authResponse(503, { ok: false }, response);
    const { data: associations, error: associationError } = await client
      .from("service_departments")
      .select("id,department_id,assigned_at,version")
      .eq("unit_id", ids.unitId)
      .eq("service_id", ids.serviceId)
      .is("ended_at", null)
      .order("assigned_at", { ascending: true })
      .order("id", { ascending: true });
    if (
      associationError ||
      !Array.isArray(associations) ||
      !associations.every(isRow)
    )
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      {
        ok: true,
        canRead,
        canManage,
        canManageDepartments: Boolean(departmentManager),
        departments,
        associations,
      },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}

export async function POST(request: NextRequest, context: Context) {
  if (!isAllowedAuthPost(request) || !isAllowedAuthPostTransport(request))
    return authResponse(403, { ok: false });
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? "",
    )
  )
    return authResponse(400, { ok: false });
  const ids = await params(context);
  if (!ids) return authResponse(400, { ok: false });
  const parsed = await readAuthJson(request, 4096);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const departmentId = parseDepartmentId(parsed.value);
  if (!departmentId) return authResponse(400, { ok: false });
  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);
    const principal = await authorized(
      client,
      ids.unitId,
      "config.services.departments.manage",
    );
    if (!principal) return authResponse(403, { ok: false }, response);
    const { data: unit, error: unitError } = await client
      .from("units")
      .select("id")
      .eq("id", ids.unitId)
      .eq("status", "active")
      .maybeSingle();
    if (unitError) return authResponse(503, { ok: false }, response);
    if (!unit) return authResponse(404, { ok: false }, response);
    const { data: service, error: serviceError } = await client
      .from("services")
      .select("id")
      .eq("id", ids.serviceId)
      .eq("unit_id", ids.unitId)
      .eq("status", "active")
      .maybeSingle();
    if (serviceError) return authResponse(503, { ok: false }, response);
    if (!service) return authResponse(404, { ok: false }, response);
    const { data: department, error: departmentError } = await client
      .from("departments")
      .select("id")
      .eq("id", departmentId)
      .eq("unit_id", ids.unitId)
      .eq("status", "active")
      .maybeSingle();
    if (departmentError) return authResponse(503, { ok: false }, response);
    if (!department) return authResponse(404, { ok: false }, response);
    const id = randomUUID();
    const { data, error } = await client
      .from("service_departments")
      .insert({
        id,
        unit_id: ids.unitId,
        service_id: ids.serviceId,
        department_id: departmentId,
      })
      .select("id")
      .maybeSingle();
    if (error)
      return authResponse(
        error.code === "23505" ? 409 : 503,
        { ok: false },
        response,
      );
    if (
      typeof data?.id !== "string" ||
      data.id.toLowerCase() !== id ||
      !uuidPattern.test(data.id)
    )
      return authResponse(503, { ok: false }, response);
    return authResponse(201, { ok: true, associationId: id }, response);
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
