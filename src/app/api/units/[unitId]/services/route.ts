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
type ServiceStatus = "active" | "inactive";
type ServiceRow = {
  id: string;
  name: string;
  status: ServiceStatus;
  version: number;
};

function isServiceRow(value: unknown): value is ServiceRow {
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

function parseServiceInput(value: unknown): {
  name: string;
  status: ServiceStatus;
} | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const input = value as Record<string, unknown>;
  if (
    Object.keys(input).length !== 2 ||
    !Object.hasOwn(input, "name") ||
    !Object.hasOwn(input, "status") ||
    typeof input.name !== "string" ||
    input.name.trim().length === 0 ||
    input.name !== input.name.trim() ||
    (input.status !== "active" && input.status !== "inactive")
  ) {
    return null;
  }
  return { name: input.name, status: input.status };
}

function parseUnitId(value: string): string | null {
  return uuidPattern.test(value) ? value.toLowerCase() : null;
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

export async function GET(request: NextRequest, context: RouteContext) {
  if (!isAllowedAuthSameOriginRead(request)) {
    return authResponse(403, { ok: false });
  }

  let response: NextResponse | undefined;
  try {
    const unitId = parseUnitId((await context.params).unitId);
    if (!unitId) return authResponse(400, { ok: false });
    const departmentIds = new URL(request.url).searchParams.getAll(
      "departmentId",
    );
    if (
      departmentIds.length > 1 ||
      (departmentIds.length === 1 && !parseUnitId(departmentIds[0]))
    ) {
      return authResponse(400, { ok: false });
    }
    const departmentId = departmentIds.length
      ? parseUnitId(departmentIds[0])
      : null;

    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client))) {
      return authResponse(403, { ok: false }, response);
    }

    const reader = await resolveCapability(
      client,
      "config.services.read_active",
      unitId,
    );
    const manager = await resolveCapability(
      client,
      "config.services.manage",
      unitId,
    );
    const canRead = Boolean(reader);
    const canManage = Boolean(manager);
    if (departmentId && !canRead) {
      return authResponse(403, { ok: false }, response);
    }
    if (!canRead && !canManage) {
      return authResponse(403, { ok: false }, response);
    }

    const { data: unit, error: unitError } = await client
      .from("units")
      .select("id")
      .eq("id", unitId)
      .eq("status", "active")
      .maybeSingle();
    if (unitError) return authResponse(503, { ok: false }, response);
    if (!unit) return authResponse(404, { ok: false }, response);

    if (departmentId) {
      const { data: department, error: departmentError } = await client
        .from("departments")
        .select("id")
        .eq("id", departmentId)
        .eq("unit_id", unitId)
        .eq("status", "active")
        .maybeSingle();
      if (departmentError) return authResponse(503, { ok: false }, response);
      if (!department) return authResponse(404, { ok: false }, response);

      const { data: associations, error: associationError } = await client
        .from("service_departments")
        .select("service_id")
        .eq("unit_id", unitId)
        .eq("department_id", departmentId)
        .is("ended_at", null);
      if (associationError) return authResponse(503, { ok: false }, response);
      if (
        !Array.isArray(associations) ||
        !associations.every(
          (row) =>
            typeof row?.service_id === "string" &&
            uuidPattern.test(row.service_id),
        )
      ) {
        return authResponse(503, { ok: false }, response);
      }
      const serviceIds = [
        ...new Set(associations.map((row) => row.service_id)),
      ];
      if (serviceIds.length === 0) {
        return authResponse(
          200,
          { ok: true, canRead, canManage, services: [] },
          response,
        );
      }

      const { data, error } = await client
        .from("services")
        .select("id,name,status,version")
        .eq("unit_id", unitId)
        .eq("status", "active")
        .in("id", serviceIds)
        .order("name", { ascending: true })
        .order("id", { ascending: true });
      if (error) return authResponse(503, { ok: false }, response);
      if (!Array.isArray(data) || !data.every(isServiceRow)) {
        return authResponse(503, { ok: false }, response);
      }
      return authResponse(
        200,
        { ok: true, canRead, canManage, services: data },
        response,
      );
    }

    let query = client
      .from("services")
      .select("id,name,status,version")
      .eq("unit_id", unitId);
    if (!canManage) query = query.eq("status", "active");

    const { data, error } = await query
      .order("name", { ascending: true })
      .order("id", { ascending: true });
    if (error) return authResponse(503, { ok: false }, response);
    if (!Array.isArray(data) || !data.every(isServiceRow)) {
      return authResponse(503, { ok: false }, response);
    }

    return authResponse(
      200,
      {
        ok: true,
        canRead,
        canManage,
        services: data,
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
  if (!isAllowedAuthPost(request) || !isAllowedAuthPostTransport(request)) {
    return authResponse(403, { ok: false });
  }
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? "",
    )
  ) {
    return authResponse(400, { ok: false });
  }

  const unitId = parseUnitId((await context.params).unitId);
  if (!unitId) return authResponse(400, { ok: false });
  const parsed = await readAuthJson(request, 4096);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const input = parseServiceInput(parsed.value);
  if (!input) return authResponse(400, { ok: false });

  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client))) {
      return authResponse(403, { ok: false }, response);
    }
    const principal = await resolveCapability(
      client,
      "config.services.manage",
      unitId,
    );
    if (!principal) return authResponse(403, { ok: false }, response);

    const { data: unit, error: unitError } = await client
      .from("units")
      .select("id")
      .eq("id", unitId)
      .eq("status", "active")
      .maybeSingle();
    if (unitError) return authResponse(503, { ok: false }, response);
    if (!unit) return authResponse(404, { ok: false }, response);

    const serviceId = randomUUID();
    const { data, error } = await client
      .from("services")
      .insert({ id: serviceId, unit_id: unitId, ...input })
      .select("id")
      .maybeSingle();
    if (error) return authResponse(503, { ok: false }, response);
    if (
      typeof data?.id !== "string" ||
      !uuidPattern.test(data.id) ||
      data.id.toLowerCase() !== serviceId
    ) {
      return authResponse(503, { ok: false }, response);
    }
    return authResponse(201, { ok: true, serviceId }, response);
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
