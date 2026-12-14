import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  readAuthJson,
} from "../../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../../lib/authz/authorization-resolver";
import { createSupabaseRouteHandlerClient } from "../../../../lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type UnitUpdate = {
  name?: string;
  code?: string | null;
  status?: "active" | "inactive";
};

function parseUnitUpdate(value: unknown): UnitUpdate | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (
    !keys.length ||
    keys.some((key) => !["name", "code", "status"].includes(key))
  )
    return null;
  const result: UnitUpdate = {};
  if ("name" in record) {
    if (
      typeof record.name !== "string" ||
      record.name.trim().length === 0 ||
      record.name !== record.name.trim()
    )
      return null;
    result.name = record.name;
  }
  if ("code" in record) {
    if (
      record.code !== null &&
      (typeof record.code !== "string" ||
        record.code.trim().length === 0 ||
        record.code !== record.code.trim())
    )
      return null;
    result.code = record.code as string | null;
  }
  if ("status" in record) {
    if (record.status !== "active" && record.status !== "inactive") return null;
    result.status = record.status;
  }
  return result;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ unitId: string }> },
) {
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
  const input = parseUnitUpdate(parsed.value);
  const { unitId } = await context.params;
  if (!input || !uuidPattern.test(unitId))
    return authResponse(400, { ok: false });
  const normalizedUnitId = unitId.toLowerCase();

  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);
    if (input.name !== undefined || input.code !== undefined) {
      const metadataPrincipal = await resolveCurrentUserAuthorizationWithClient(
        client,
        {
          permissionCode: "institution.units.metadata.update",
          scope: { type: "institution" },
        },
      );
      if (!metadataPrincipal) return authResponse(403, { ok: false }, response);
    }
    if (input.status !== undefined) {
      const statusPrincipal = await resolveCurrentUserAuthorizationWithClient(
        client,
        {
          permissionCode: "institution.units.status.update",
          scope: { type: "institution" },
        },
      );
      if (!statusPrincipal) return authResponse(403, { ok: false }, response);
    }

    const { data, error } = await client
      .from("units")
      .update(input)
      .eq("id", normalizedUnitId)
      .select("id")
      .maybeSingle();
    if (error)
      return authResponse(
        error.code === "23505" ? 409 : 503,
        { ok: false },
        response,
      );
    if (!data) return authResponse(404, { ok: false }, response);
    if (
      typeof data.id !== "string" ||
      data.id.toLowerCase() !== normalizedUnitId
    )
      return authResponse(503, { ok: false }, response);
    return authResponse(200, { ok: true, unitId: normalizedUnitId }, response);
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
