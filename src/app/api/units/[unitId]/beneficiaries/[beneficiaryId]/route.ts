import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthPost,
  isAllowedAuthPostTransport,
  isAllowedAuthSameOriginRead,
  readAuthJson,
} from "../../../../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../../../../lib/authz/authorization-resolver";
import { parseBeneficiaryIdentityInput } from "../../../../../../lib/beneficiaries/identity-input";
import { createSupabaseRouteHandlerClient } from "../../../../../../lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type RouteContext = {
  params: Promise<{ unitId: string; beneficiaryId: string }>;
};

type BeneficiaryIdentity = {
  id: string;
  full_name: string;
  social_name: string | null;
};

function isBeneficiaryIdentity(value: unknown): value is BeneficiaryIdentity {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.full_name === "string" &&
    (row.social_name === null || typeof row.social_name === "string")
  );
}

export async function GET(request: NextRequest, context: RouteContext) {
  if (!isAllowedAuthSameOriginRead(request)) {
    return authResponse(403, { ok: false });
  }

  let response: NextResponse | undefined;
  try {
    const { unitId: requestedUnitId, beneficiaryId: requestedBeneficiaryId } =
      await context.params;
    if (
      !uuidPattern.test(requestedUnitId) ||
      !uuidPattern.test(requestedBeneficiaryId)
    ) {
      return authResponse(400, { ok: false });
    }
    const unitId = requestedUnitId.toLowerCase();
    const beneficiaryId = requestedBeneficiaryId.toLowerCase();

    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client))) {
      return authResponse(403, { ok: false }, response);
    }
    const principal = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    if (!principal) return authResponse(403, { ok: false }, response);

    const { data, error } = await client
      .from("beneficiaries")
      .select("id,full_name,social_name")
      .eq("id", beneficiaryId)
      .eq("origin_unit_id", unitId)
      .maybeSingle();

    if (error) return authResponse(503, { ok: false }, response);
    if (data === null) return authResponse(404, { ok: false }, response);
    if (
      !isBeneficiaryIdentity(data) ||
      data.id.toLowerCase() !== beneficiaryId
    ) {
      return authResponse(503, { ok: false }, response);
    }

    return authResponse(
      200,
      {
        ok: true,
        beneficiary: {
          id: data.id,
          fullName: data.full_name,
          socialName: data.social_name,
        },
      },
      response,
    );
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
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

  let response: NextResponse | undefined;
  try {
    const { unitId: requestedUnitId, beneficiaryId: requestedBeneficiaryId } =
      await context.params;
    if (
      !uuidPattern.test(requestedUnitId) ||
      !uuidPattern.test(requestedBeneficiaryId)
    ) {
      return authResponse(400, { ok: false });
    }
    const unitId = requestedUnitId.toLowerCase();
    const beneficiaryId = requestedBeneficiaryId.toLowerCase();

    const parsed = await readAuthJson(request, 4096);
    if (!parsed.ok) return authResponse(parsed.status, { ok: false });
    const identity = parseBeneficiaryIdentityInput(parsed.value);
    if (!identity) return authResponse(400, { ok: false });

    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client))) {
      return authResponse(403, { ok: false }, response);
    }
    const principal = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "beneficiary.identity.update",
      scope: { type: "unit", unitId },
    });
    if (!principal) return authResponse(403, { ok: false }, response);

    const update: { full_name: string; social_name?: string | null } = {
      full_name: identity.fullName,
    };
    if (
      typeof parsed.value === "object" &&
      parsed.value !== null &&
      Object.hasOwn(parsed.value, "socialName")
    ) {
      update.social_name = identity.socialName;
    }

    const { data, error } = await client
      .from("beneficiaries")
      .update(update)
      .eq("id", beneficiaryId)
      .eq("origin_unit_id", unitId)
      .select("id")
      .maybeSingle();

    if (error) return authResponse(503, { ok: false }, response);
    if (data === null) return authResponse(404, { ok: false }, response);
    if (
      typeof data !== "object" ||
      data === null ||
      !uuidPattern.test(data.id) ||
      data.id.toLowerCase() !== beneficiaryId
    ) {
      return authResponse(503, { ok: false }, response);
    }

    return authResponse(200, { ok: true }, response);
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
