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
type CategoryStatus = "active" | "inactive";
type CategoryRow = {
  id: string;
  name: string;
  status: CategoryStatus;
  version: number;
};

function parseUnitId(value: string): string | null {
  return uuidPattern.test(value) ? value.toLowerCase() : null;
}

function isCategoryRow(value: unknown): value is CategoryRow {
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

function parseCreate(value: unknown): {
  name: string;
  status: CategoryStatus;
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

async function isActiveUnit(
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
  if (error) return { response: authResponse(503, { ok: false }, response) };
  if (!data) return { response: authResponse(404, { ok: false }, response) };
  return { response: null };
}

export async function GET(request: NextRequest, context: RouteContext) {
  if (!isAllowedAuthSameOriginRead(request))
    return authResponse(403, { ok: false });

  let response: NextResponse | undefined;
  try {
    const unitId = parseUnitId((await context.params).unitId);
    if (!unitId) return authResponse(400, { ok: false });
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);

    const reader = await resolveCapability(
      client,
      "config.categories.read_active",
      unitId,
    );
    const manager = await resolveCapability(
      client,
      "config.categories.manage",
      unitId,
    );
    const canRead = Boolean(reader);
    const canManage = Boolean(manager);
    if (!canRead && !canManage)
      return authResponse(403, { ok: false }, response);

    const unitCheck = await isActiveUnit(client, unitId, response);
    if (unitCheck.response) return unitCheck.response;

    let query = client
      .from("config_categories")
      .select("id,name,status,version")
      .eq("unit_id", unitId);
    if (!canManage) query = query.eq("status", "active");
    const { data, error } = await query
      .order("name", { ascending: true })
      .order("id", { ascending: true });
    if (error || !Array.isArray(data) || !data.every(isCategoryRow))
      return authResponse(503, { ok: false }, response);

    return authResponse(
      200,
      { ok: true, canRead, canManage, items: data },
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
  ) {
    return authResponse(400, { ok: false });
  }

  const unitId = parseUnitId((await context.params).unitId);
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
    if (
      !(await resolveCapability(client, "config.categories.manage", unitId))
    ) {
      return authResponse(403, { ok: false }, response);
    }

    const unitCheck = await isActiveUnit(client, unitId, response);
    if (unitCheck.response) return unitCheck.response;

    const { data, error } = await client
      .from("config_categories")
      .insert({ unit_id: unitId, ...input })
      .select("id,version")
      .maybeSingle();
    if (error) return authResponse(503, { ok: false }, response);
    if (
      typeof data?.id !== "string" ||
      !uuidPattern.test(data.id) ||
      !Number.isSafeInteger(data.version) ||
      data.version !== 1
    ) {
      return authResponse(503, { ok: false }, response);
    }
    return authResponse(
      201,
      { ok: true, id: data.id, version: data.version },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
