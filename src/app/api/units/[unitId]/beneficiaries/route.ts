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
import { parseBeneficiaryIdentityInput } from "../../../../../lib/beneficiaries/identity-input";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const identityPageSize = 50;
const identityFetchSize = identityPageSize + 1;
const maximumIdentityPage = 10_000;
const minimumIdentitySearchLength = 3;
const maximumIdentitySearchLength = 100;

type RouteContext = { params: Promise<{ unitId: string }> };

type BeneficiaryIdentityRow = {
  id: string;
  full_name: string;
  social_name: string | null;
};

function isBeneficiaryIdentityRow(
  value: unknown,
): value is BeneficiaryIdentityRow {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    uuidPattern.test(row.id) &&
    typeof row.full_name === "string" &&
    (row.social_name === null || typeof row.social_name === "string")
  );
}

type IdentitySearchMode = "name" | "cpf" | "phone" | "id";
type ParsedIdentityQuery = {
  page: number;
  mode: IdentitySearchMode;
  q: string | null;
};

function normalizeCpf(value: string): string | null {
  const trimmed = value.trim();
  if (!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(trimmed)) return null;
  const digits = trimmed.replaceAll(/\D/g, "");
  if (/^(\d)\1{10}$/.test(digits)) return null;

  const checkDigit = (length: number, initialWeight: number) => {
    let sum = 0;
    for (let index = 0; index < length; index += 1) {
      sum += Number(digits[index]) * (initialWeight - index);
    }
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };

  if (
    checkDigit(9, 10) !== Number(digits[9]) ||
    checkDigit(10, 11) !== Number(digits[10])
  ) {
    return null;
  }
  return digits;
}

function normalizePhone(value: string): string | null {
  const trimmed = value.trim();
  if (!/^\+?[\d().\-\s]+$/.test(trimmed)) return null;
  const digits = trimmed.replaceAll(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

function readIdentityQuery(request: NextRequest): ParsedIdentityQuery | null {
  const params = request.nextUrl.searchParams;
  if (
    [...params.keys()].some(
      (key) => key !== "page" && key !== "q" && key !== "mode",
    )
  )
    return null;

  const pageValues = params.getAll("page");
  if (pageValues.length > 1) return null;
  const pageValue = pageValues[0];
  if (pageValue !== undefined && !/^[1-9]\d*$/.test(pageValue)) return null;
  const page = pageValue === undefined ? 1 : Number(pageValue);
  if (!Number.isSafeInteger(page) || page > maximumIdentityPage) return null;

  const modeValues = params.getAll("mode");
  if (modeValues.length > 1) return null;
  const rawMode = modeValues[0] ?? "name";
  if (
    rawMode !== "name" &&
    rawMode !== "cpf" &&
    rawMode !== "phone" &&
    rawMode !== "id"
  ) {
    return null;
  }
  const mode: IdentitySearchMode = rawMode;

  const queryValues = params.getAll("q");
  if (queryValues.length > 1) return null;
  if (queryValues.length === 0) {
    return mode === "name" ? { page, mode, q: null } : null;
  }
  const rawQuery = queryValues[0];
  if (/\p{Cc}/u.test(rawQuery)) return null;
  const q = rawQuery.trim();
  if (q.length === 0) return null;

  if (mode !== "name" && page !== 1) return null;
  if (mode === "name") {
    const length = Array.from(q).length;
    if (
      length < minimumIdentitySearchLength ||
      length > maximumIdentitySearchLength
    ) {
      return null;
    }
    return { page, mode, q };
  }

  if (mode === "cpf") {
    const normalized = normalizeCpf(q);
    return normalized ? { page, mode, q: normalized } : null;
  }
  if (mode === "phone") {
    const normalized = normalizePhone(q);
    return normalized ? { page, mode, q: normalized } : null;
  }
  if (!uuidPattern.test(q)) return null;
  return { page, mode, q: q.toLowerCase() };
}

function quotePostgrestValue(value: string): string {
  return `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

function makeLiteralNamePattern(query: string): string {
  const escaped = query.replace(/[\\%_*]/g, "\\$&");
  return quotePostgrestValue(`%${escaped}%`);
}

export async function GET(request: NextRequest, context: RouteContext) {
  if (!isAllowedAuthSameOriginRead(request)) {
    return authResponse(403, { ok: false });
  }

  let response: NextResponse | undefined;
  try {
    const { unitId: requestedUnitId } = await context.params;
    if (!uuidPattern.test(requestedUnitId)) {
      return authResponse(400, { ok: false });
    }
    const identityQuery = readIdentityQuery(request);
    if (identityQuery === null) return authResponse(400, { ok: false });
    const { page, mode, q } = identityQuery;
    const unitId = requestedUnitId.toLowerCase();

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

    let canUpdate = false;
    try {
      canUpdate = Boolean(
        await resolveCurrentUserAuthorizationWithClient(client, {
          permissionCode: "beneficiary.identity.update",
          scope: { type: "unit", unitId },
        }),
      );
    } catch {
      canUpdate = false;
    }

    const pageSize = mode === "name" ? identityPageSize : 1;
    const fetchSize = mode === "name" ? identityFetchSize : 1;
    const first = (page - 1) * pageSize;
    const last = first + fetchSize - 1;
    let query = client
      .from("beneficiaries")
      .select("id,full_name,social_name")
      .eq("origin_unit_id", unitId);
    if (q !== null) {
      if (mode === "name") {
        // OR filters are avoided because they add PostgREST filter grammar.
        query = query.ilike("full_name", makeLiteralNamePattern(q));
      } else {
        // CPF/phone lookup is canonical digits-only; future write paths must
        // persist that same representation. This route never partially searches IDs.
        query = query.eq(mode, q);
      }
    }
    const { data, error } = await query
      .order("full_name", { ascending: true })
      .order("id", { ascending: true })
      .range(first, last);

    if (error) return authResponse(503, { ok: false }, response);
    if (
      !Array.isArray(data) ||
      data.length > identityFetchSize ||
      !data.every(isBeneficiaryIdentityRow)
    ) {
      return authResponse(503, { ok: false }, response);
    }

    return authResponse(
      200,
      {
        ok: true,
        canUpdate,
        beneficiaries: data
          .slice(0, pageSize)
          .map(({ id, full_name, social_name }) => ({
            id,
            fullName: full_name,
            socialName: social_name,
          })),
        nextPage:
          mode === "name" &&
          data.length > identityPageSize &&
          page < maximumIdentityPage
            ? page + 1
            : null,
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

  let response: NextResponse | undefined;
  try {
    const { unitId: requestedUnitId } = await context.params;
    if (!uuidPattern.test(requestedUnitId)) {
      return authResponse(400, { ok: false });
    }
    const unitId = requestedUnitId.toLowerCase();

    if (
      !/^application\/json(?:\s*;|$)/i.test(
        request.headers.get("content-type") ?? "",
      )
    ) {
      return authResponse(400, { ok: false });
    }

    const parsed = await readAuthJson(request);
    if (!parsed.ok) return authResponse(parsed.status, { ok: false });
    const identity = parseBeneficiaryIdentityInput(parsed.value);
    if (!identity) return authResponse(400, { ok: false });

    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client))) {
      return authResponse(403, { ok: false }, response);
    }
    const principal = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "beneficiary.identity.create",
      scope: { type: "unit", unitId },
    });
    if (!principal) return authResponse(403, { ok: false }, response);

    const beneficiaryId = randomUUID();
    const { error } = await client.from("beneficiaries").insert({
      id: beneficiaryId,
      full_name: identity.fullName,
      social_name: identity.socialName,
      origin_unit_id: unitId,
      created_by: principal.subjectId,
    });
    if (error) return authResponse(503, { ok: false }, response);

    return authResponse(201, { ok: true, id: beneficiaryId }, response);
  } catch {
    return response
      ? authResponse(503, { ok: false }, response)
      : authResponse(503, { ok: false });
  }
}
