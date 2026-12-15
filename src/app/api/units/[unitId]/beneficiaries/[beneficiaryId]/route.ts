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
import { parseBeneficiaryProfilePatch } from "../../../../../../lib/beneficiaries/profile-patch";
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
  profile_version: number;
};

function isBeneficiaryIdentity(value: unknown): value is BeneficiaryIdentity {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.full_name === "string" &&
    (row.social_name === null || typeof row.social_name === "string") &&
    typeof row.profile_version === "number" &&
    Number.isSafeInteger(row.profile_version) &&
    row.profile_version > 0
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
      .select("id,full_name,social_name,profile_version")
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

    response.headers.set("ETag", `"${data.profile_version}"`);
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
  const ifMatch = request.headers.get("if-match");
  if (ifMatch === null) return authResponse(428, { ok: false });
  const ifMatchVersion = /^"([1-9][0-9]*)"$/.exec(ifMatch);
  const expectedVersion = ifMatchVersion ? Number(ifMatchVersion[1]) : NaN;
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 1) {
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
    const profilePatch = parseBeneficiaryProfilePatch(parsed.value);
    if (!profilePatch) return authResponse(400, { ok: false });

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

    // No role mapping exists for this candidate capability; identity.update
    // alone must never enable any central profile write.
    const profilePrincipal = await resolveCurrentUserAuthorizationWithClient(
      client,
      {
        permissionCode: "beneficiary.profile.update",
        scope: { type: "unit", unitId },
      },
    );
    if (!profilePrincipal) {
      return authResponse(403, { ok: false }, response);
    }

    // D00-03/04/16 remain open; birth-date collection is explicitly blocked.
    if (Object.hasOwn(profilePatch.update, "birth_date")) {
      return authResponse(403, { ok: false }, response);
    }

    const requiredFieldPermissions = [
      ...(Object.hasOwn(profilePatch.update, "rg") ||
      Object.hasOwn(profilePatch.update, "cpf")
        ? ["beneficiary.identity.update.restricted"]
        : []),
      ...(Object.hasOwn(profilePatch.update, "sus_card_number")
        ? ["beneficiary.health.identity.update"]
        : []),
    ];
    for (const permissionCode of requiredFieldPermissions) {
      const fieldPrincipal = await resolveCurrentUserAuthorizationWithClient(
        client,
        {
          permissionCode,
          scope: { type: "unit", unitId },
        },
      );
      if (!fieldPrincipal) {
        return authResponse(403, { ok: false }, response);
      }
    }

    const { data, error } = await client
      .from("beneficiaries")
      .update(profilePatch.update)
      .eq("id", beneficiaryId)
      .eq("origin_unit_id", unitId)
      .eq("profile_version", expectedVersion)
      .select("id,profile_version")
      .maybeSingle();

    if (error) return authResponse(503, { ok: false }, response);
    if (data === null) return authResponse(412, { ok: false }, response);
    if (
      typeof data !== "object" ||
      data === null ||
      !uuidPattern.test(data.id) ||
      data.id.toLowerCase() !== beneficiaryId ||
      typeof data.profile_version !== "number" ||
      !Number.isSafeInteger(data.profile_version) ||
      data.profile_version < 1
    ) {
      return authResponse(503, { ok: false }, response);
    }

    response.headers.set("ETag", `"${data.profile_version}"`);
    return authResponse(200, { ok: true }, response);
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
