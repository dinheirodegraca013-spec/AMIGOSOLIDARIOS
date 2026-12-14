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
  params: Promise<{ unitId: string; serviceId: string }>;
};
type ServiceStatus = "active" | "inactive";

function parsePatch(value: unknown): {
  expectedVersion: number;
  update: { name?: string; status?: ServiceStatus };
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
  ) {
    return null;
  }

  const update: { name?: string; status?: ServiceStatus } = {};
  if (Object.hasOwn(input, "name")) {
    if (
      typeof input.name !== "string" ||
      input.name.trim().length === 0 ||
      input.name !== input.name.trim()
    ) {
      return null;
    }
    update.name = input.name;
  }
  if (Object.hasOwn(input, "status")) {
    if (input.status !== "active" && input.status !== "inactive") return null;
    update.status = input.status;
  }
  if (!Object.keys(update).length) return null;
  return { expectedVersion: input.version as number, update };
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

  const parsed = await readAuthJson(request, 4096);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const input = parsePatch(parsed.value);
  if (!input) return authResponse(400, { ok: false });

  let response: NextResponse | undefined;
  try {
    const { unitId: requestedUnitId, serviceId: requestedServiceId } =
      await context.params;
    if (
      !uuidPattern.test(requestedUnitId) ||
      !uuidPattern.test(requestedServiceId)
    ) {
      return authResponse(400, { ok: false });
    }
    const unitId = requestedUnitId.toLowerCase();
    const serviceId = requestedServiceId.toLowerCase();

    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client))) {
      return authResponse(403, { ok: false }, response);
    }
    const principal = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "config.services.manage",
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

    const { data, error } = await client
      .from("services")
      .update(input.update)
      .eq("id", serviceId)
      .eq("unit_id", unitId)
      .eq("version", input.expectedVersion)
      .select("id,version")
      .maybeSingle();
    if (error) {
      // The database rejects reactivation of inactive services with a check
      // violation. Keep the response generic so database details stay private.
      if (error.code === "23514") {
        return authResponse(422, { ok: false }, response);
      }
      return authResponse(503, { ok: false }, response);
    }
    if (data === null) {
      const { data: current, error: readError } = await client
        .from("services")
        .select("id,version")
        .eq("id", serviceId)
        .eq("unit_id", unitId)
        .maybeSingle();
      if (readError) return authResponse(503, { ok: false }, response);
      if (
        typeof current?.version === "number" &&
        Number.isSafeInteger(current.version) &&
        current.version > 0
      ) {
        return authResponse(
          409,
          { ok: false, conflict: true, currentVersion: current.version },
          response,
        );
      }
      return authResponse(404, { ok: false }, response);
    }
    if (
      typeof data.id !== "string" ||
      !uuidPattern.test(data.id) ||
      data.id.toLowerCase() !== serviceId ||
      !Number.isSafeInteger(data.version) ||
      (data.version as number) <= input.expectedVersion
    ) {
      return authResponse(503, { ok: false }, response);
    }
    return authResponse(
      200,
      { ok: true, serviceId, version: data.version },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
