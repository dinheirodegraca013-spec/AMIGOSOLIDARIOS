import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../../../../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  readAuthJson,
} from "../../../../../../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../../../../../../lib/authz/authorization-resolver";
import { createSupabaseRouteHandlerClient } from "../../../../../../../../lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Context = {
  params: Promise<{ unitId: string; serviceId: string; associationId: string }>;
};

function parseInput(value: unknown): number | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const input = value as Record<string, unknown>;
  return Object.keys(input).length === 2 &&
    input.action === "end" &&
    Number.isSafeInteger(input.version) &&
    (input.version as number) > 0
    ? (input.version as number)
    : null;
}

export async function PATCH(request: NextRequest, context: Context) {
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
  const version = parseInput(parsed.value);
  if (version === null) return authResponse(400, { ok: false });
  const values = await context.params;
  if (
    ![values.unitId, values.serviceId, values.associationId].every((id) =>
      uuidPattern.test(id),
    )
  )
    return authResponse(400, { ok: false });
  const unitId = values.unitId.toLowerCase();
  const serviceId = values.serviceId.toLowerCase();
  const associationId = values.associationId.toLowerCase();
  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);
    const principal = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "config.services.departments.manage",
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
    const { data: service, error: serviceError } = await client
      .from("services")
      .select("id")
      .eq("id", serviceId)
      .eq("unit_id", unitId)
      .eq("status", "active")
      .maybeSingle();
    if (serviceError) return authResponse(503, { ok: false }, response);
    if (!service) return authResponse(404, { ok: false }, response);
    const { data, error } = await client
      .from("service_departments")
      .update({
        ended_at: new Date().toISOString(),
        ended_by: principal.subjectId,
        version: version + 1,
      })
      .eq("id", associationId)
      .eq("unit_id", unitId)
      .eq("service_id", serviceId)
      .eq("version", version)
      .is("ended_at", null)
      .select("id,version")
      .maybeSingle();
    if (error) return authResponse(503, { ok: false }, response);
    if (!data) {
      const { data: current, error: readError } = await client
        .from("service_departments")
        .select("id,version")
        .eq("id", associationId)
        .eq("unit_id", unitId)
        .eq("service_id", serviceId)
        .maybeSingle();
      if (readError) return authResponse(503, { ok: false }, response);
      return current
        ? authResponse(409, { ok: false, conflict: true }, response)
        : authResponse(404, { ok: false }, response);
    }
    if (data.id.toLowerCase() !== associationId || data.version !== version + 1)
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      { ok: true, associationId, version: data.version },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
