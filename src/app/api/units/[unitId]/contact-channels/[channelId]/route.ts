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
type RouteContext = { params: Promise<{ unitId: string; channelId: string }> };
type ChannelStatus = "active" | "inactive";
function parsePatch(value: unknown): {
  version: number;
  update: { name?: string; status?: ChannelStatus };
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
  const update: { name?: string; status?: ChannelStatus } = {};
  if (Object.hasOwn(input, "name")) {
    if (
      typeof input.name !== "string" ||
      input.name.trim().length === 0 ||
      input.name !== input.name.trim()
    )
      return null;
    update.name = input.name;
  }
  if (Object.hasOwn(input, "status")) {
    if (input.status !== "active" && input.status !== "inactive") return null;
    update.status = input.status;
  }
  if (!Object.keys(update).length) return null;
  return { version: input.version as number, update };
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
  const parsed = await readAuthJson(request, 4096);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const input = parsePatch(parsed.value);
  if (!input) return authResponse(400, { ok: false });
  let response: NextResponse | undefined;
  try {
    const params = await context.params;
    if (!uuidPattern.test(params.unitId) || !uuidPattern.test(params.channelId))
      return authResponse(400, { ok: false });
    const unitId = params.unitId.toLowerCase(),
      id = params.channelId.toLowerCase();
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);
    const principal = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "config.contact_channels.manage",
      scope: { type: "unit", unitId },
    });
    if (!principal) return authResponse(403, { ok: false }, response);
    const { data: unit, error: unitError } = await client
      .from("units")
      .select("id")
      .eq("id", unitId)
      .eq("status", "active")
      .maybeSingle();
    if (unitError) return authResponse(503, { ok: false }, response);
    if (!unit) return authResponse(404, { ok: false }, response);

    // An explicit active status is permitted only while the row is already active.
    // The status predicate makes this invariant atomic with the versioned update.
    let updateQuery = client
      .from("contact_channels")
      .update(input.update)
      .eq("id", id)
      .eq("unit_id", unitId)
      .eq("version", input.version);
    if (input.update.status === "active")
      updateQuery = updateQuery.eq("status", "active");
    const { data, error } = await updateQuery
      .select("id,version")
      .maybeSingle();
    if (error) return authResponse(503, { ok: false }, response);
    if (data === null) {
      const { data: current, error: currentError } = await client
        .from("contact_channels")
        .select("id,status,version")
        .eq("id", id)
        .eq("unit_id", unitId)
        .maybeSingle();
      if (currentError) return authResponse(503, { ok: false }, response);
      if (!current) return authResponse(404, { ok: false }, response);
      if (
        typeof current.version !== "number" ||
        !Number.isSafeInteger(current.version) ||
        current.version <= 0
      )
        return authResponse(503, { ok: false }, response);
      if (current.version !== input.version)
        return authResponse(
          409,
          { ok: false, conflict: true, currentVersion: current.version },
          response,
        );
      if (input.update.status === "active" && current.status === "inactive")
        return authResponse(
          422,
          { ok: false, code: "reactivation_not_supported" },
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
    return authResponse(200, { ok: true, id, version: data.version }, response);
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
