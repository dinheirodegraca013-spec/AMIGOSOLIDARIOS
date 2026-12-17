import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  isAllowedAuthSameOriginRead,
  readAuthJson,
} from "../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../lib/authz/authorization-resolver";
import { createSupabaseRouteHandlerClient } from "../../../lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type UnitMetadata = {
  id: string;
  name: string;
  code: string | null;
  status: "active" | "inactive";
};

function isUnitMetadata(value: unknown): value is UnitMetadata {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.name === "string" &&
    (row.code === null || typeof row.code === "string") &&
    (row.status === "active" || row.status === "inactive")
  );
}

export async function GET(request: NextRequest) {
  if (!isAllowedAuthSameOriginRead(request)) {
    return authResponse(403, { ok: false });
  }
  if (request.nextUrl.searchParams.size !== 0) {
    return authResponse(400, { ok: false });
  }

  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client))) {
      return authResponse(403, { ok: false }, response);
    }
    const principal = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "institution.units.metadata.read",
      scope: { type: "institution" },
    });
    if (!principal) return authResponse(403, { ok: false }, response);

    let canCreate = false;
    try {
      canCreate = Boolean(
        await resolveCurrentUserAuthorizationWithClient(client, {
          permissionCode: "institution.units.metadata.create",
          scope: { type: "institution" },
        }),
      );
    } catch {
      canCreate = false;
    }

    let canUpdate = false;
    try {
      canUpdate = Boolean(
        await resolveCurrentUserAuthorizationWithClient(client, {
          permissionCode: "institution.units.metadata.update",
          scope: { type: "institution" },
        }),
      );
    } catch {
      canUpdate = false;
    }

    let canUpdateStatus = false;
    try {
      canUpdateStatus = Boolean(
        await resolveCurrentUserAuthorizationWithClient(client, {
          permissionCode: "institution.units.status.update",
          scope: { type: "institution" },
        }),
      );
    } catch {
      canUpdateStatus = false;
    }

    const { data, error } = await client
      .from("units")
      .select("id,name,code,status")
      .order("name", { ascending: true })
      .order("id", { ascending: true });

    if (error) return authResponse(503, { ok: false }, response);
    if (!Array.isArray(data) || !data.every(isUnitMetadata)) {
      return authResponse(503, { ok: false }, response);
    }

    return authResponse(
      200,
      {
        ok: true,
        canCreate,
        canUpdate,
        canUpdateStatus,
        units: data.map(({ id, name, code, status }) => ({
          id,
          name,
          code,
          status,
        })),
      },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}

type UnitInput = { name: string; code: string | null };

function parseUnitInput(value: unknown): UnitInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const record = value as Record<string, unknown>;
  if (Object.keys(record).some((key) => key !== "name" && key !== "code"))
    return null;
  if (
    typeof record.name !== "string" ||
    record.name.trim().length === 0 ||
    record.name !== record.name.trim()
  ) {
    return null;
  }
  if (record.code === undefined || record.code === null) {
    return { name: record.name, code: null };
  }
  if (
    typeof record.code !== "string" ||
    record.code.trim().length === 0 ||
    record.code !== record.code.trim()
  ) {
    return null;
  }
  return { name: record.name, code: record.code };
}

export async function POST(request: NextRequest) {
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
  const input = parseUnitInput(parsed.value);
  if (!input) return authResponse(400, { ok: false });

  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client))) {
      return authResponse(403, { ok: false }, response);
    }
    const principal = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "institution.units.metadata.create",
      scope: { type: "institution" },
    });
    if (!principal) return authResponse(403, { ok: false }, response);

    const { data: organization, error: organizationError } = await client
      .from("organizations")
      .select("id")
      .eq("singleton_key", true)
      .maybeSingle();
    if (
      organizationError ||
      !organization ||
      !uuidPattern.test(organization.id)
    ) {
      return authResponse(503, { ok: false }, response);
    }

    const { data, error } = await client
      .from("units")
      .insert({
        organization_id: organization.id,
        name: input.name,
        code: input.code,
      })
      .select("id")
      .single();
    if (error) {
      return authResponse(
        error.code === "23505" ? 409 : 503,
        { ok: false },
        response,
      );
    }
    if (!uuidPattern.test(data?.id ?? "")) {
      return authResponse(503, { ok: false }, response);
    }

    return authResponse(201, { ok: true, unitId: data.id }, response);
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
