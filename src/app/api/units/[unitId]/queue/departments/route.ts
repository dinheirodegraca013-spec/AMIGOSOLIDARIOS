import { type NextRequest, NextResponse } from "next/server";
import { hasCurrentAal2Session } from "../../../../../../lib/auth/assurance";
import {
  authResponse,
  isAllowedAuthSameOriginRead,
} from "../../../../../../lib/auth/http";
import { resolveCurrentUserAuthorizationWithClient } from "../../../../../../lib/authz/authorization-resolver";
import { isUserInDepartmentWithClient } from "../../../../../../lib/authz/department-scope";
import { createSupabaseRouteHandlerClient } from "../../../../../../lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ unitId: string }> },
) {
  if (!isAllowedAuthSameOriginRead(request))
    return authResponse(403, { ok: false });
  const { unitId: rawUnitId } = await context.params;
  if (!uuidPattern.test(rawUnitId) || request.nextUrl.searchParams.size !== 0)
    return authResponse(400, { ok: false });
  const unitId = rawUnitId.toLowerCase();
  let response: NextResponse | undefined;
  try {
    response = new NextResponse();
    const client = createSupabaseRouteHandlerClient(request, response);
    if (!(await hasCurrentAal2Session(client)))
      return authResponse(403, { ok: false }, response);
    const reader = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "queue.entries.read",
      scope: { type: "unit", unitId },
    });
    if (!reader) return authResponse(403, { ok: false }, response);
    const identity = await resolveCurrentUserAuthorizationWithClient(client, {
      permissionCode: "beneficiary.identity.read",
      scope: { type: "unit", unitId },
    });
    if (!identity) return authResponse(403, { ok: false }, response);
    const { data: auth, error: authError } = await client.auth.getUser();
    if (authError || !auth.user || !uuidPattern.test(auth.user.id))
      return authResponse(403, { ok: false }, response);
    const now = new Date().toISOString();
    const { data: assignments, error: assignmentError } = await client
      .from("user_department_assignments")
      .select(
        "auth_user_id,unit_id,department_id,unit_assignment_id,valid_from,valid_until",
      )
      .eq("auth_user_id", auth.user.id)
      .eq("unit_id", unitId)
      .lte("valid_from", now)
      .or(`valid_until.is.null,valid_until.gt.${now}`);
    if (
      assignmentError ||
      !Array.isArray(assignments) ||
      !assignments.every(isRow)
    )
      return authResponse(503, { ok: false }, response);
    const departmentIds = [
      ...new Set(
        assignments
          .map((row) => row.department_id)
          .filter(
            (id): id is string =>
              typeof id === "string" && uuidPattern.test(id),
          ),
      ),
    ];
    if (departmentIds.length !== assignments.length)
      return authResponse(503, { ok: false }, response);
    const scopedIds: string[] = [];
    for (const departmentId of departmentIds) {
      if (await isUserInDepartmentWithClient(client, unitId, departmentId))
        scopedIds.push(departmentId);
    }
    if (!scopedIds.length)
      return authResponse(200, { ok: true, departments: [] }, response);
    const { data: departments, error: departmentError } = await client
      .from("departments")
      .select("id,name")
      .eq("unit_id", unitId)
      .eq("status", "active")
      .in("id", scopedIds)
      .order("name", { ascending: true })
      .order("id", { ascending: true });
    if (
      departmentError ||
      !Array.isArray(departments) ||
      !departments.every(
        (row: unknown) =>
          isRow(row) &&
          typeof row.id === "string" &&
          uuidPattern.test(row.id) &&
          typeof row.name === "string",
      )
    )
      return authResponse(503, { ok: false }, response);
    return authResponse(
      200,
      {
        ok: true,
        departments: departments.map((row: Row) => ({
          id: row.id,
          name: row.name,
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
