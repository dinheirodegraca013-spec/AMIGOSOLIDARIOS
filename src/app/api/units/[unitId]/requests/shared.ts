import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthSameOriginRead,
} from "../../../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../../../lib/authz/authorization-resolver";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

export type RouteContext = {
  params: Promise<{ unitId: string; requestId?: string }>;
};
export const validUuid = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
export { authResponse };

export async function authorizeRequests(
  request: NextRequest,
  unitId: string,
): Promise<{ denied: NextResponse }> {
  if (!isAllowedAuthSameOriginRead(request))
    return { denied: authResponse(403, { ok: false }) };
  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return { denied: authResponse(403, { ok: false }, response) };
    const identity = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    const capability = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "requests.records.read",
      scope: { type: "unit", unitId },
    });
    if (!identity || !capability)
      return { denied: authResponse(403, { ok: false }, response) };
    return { denied: authResponse(403, { ok: false }, response) };
  } catch {
    return { denied: authResponse(503, { ok: false }, response) };
  }
}
