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
    const { data, error } = await client.rpc("sigs_service_department_end", {
      p_unit_id: unitId,
      p_service_id: serviceId,
      p_association_id: associationId,
      p_expected_version: version,
    });
    if (error) return authResponse(503, { ok: false }, response);
    if (typeof data !== "object" || data === null || Array.isArray(data))
      return authResponse(503, { ok: false }, response);
    const outcome = data as Record<string, unknown>;
    if (outcome.status === "not_found")
      return authResponse(404, { ok: false }, response);
    if (outcome.status === "conflict")
      return authResponse(409, { ok: false, conflict: true }, response);
    if (
      outcome.status !== "updated" ||
      typeof outcome.association_id !== "string" ||
      outcome.association_id.toLowerCase() !== associationId ||
      outcome.version !== version + 1
    )
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      { ok: true, associationId, version: outcome.version },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
