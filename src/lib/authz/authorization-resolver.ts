import "server-only";

import type { createSupabaseRouteHandlerClient } from "../supabase/server";
import { createSupabaseServerActionClient } from "../supabase/server";
import {
  type AuthorizationAssignment,
  type AuthorizationGrant,
  type AuthorizationRequest,
  isAuthorized,
  type ResolvedAuthorizationPrincipal,
} from "./authorization";
import { isRoleCode } from "./roles";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const permissionCodePattern = /^[a-z][a-z0-9]*(?:[._][a-z][a-z0-9]*)+$/;
const instantPattern =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/;

type Row = Record<string, unknown>;
type AuthorizationClient = ReturnType<typeof createSupabaseRouteHandlerClient>;

function isRow(value: unknown): value is Row {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && uuidPattern.test(value);
}

function isInstant(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = instantPattern.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offsetHour = match[9] === undefined ? 0 : Number(match[9]);
  const offsetMinute = match[10] === undefined ? 0 : Number(match[10]);
  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    hour > 23 ||
    minute > 59 ||
    second > 59 ||
    offsetHour > 23 ||
    offsetMinute > 59
  ) {
    return false;
  }
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  return (
    day >= 1 &&
    day <= daysInMonth[month - 1] &&
    Number.isFinite(Date.parse(value))
  );
}

function isValidRequest(request: unknown): request is AuthorizationRequest {
  if (typeof request !== "object" || request === null) return false;
  const candidate = request as AuthorizationRequest;
  if (
    typeof candidate.permissionCode !== "string" ||
    !permissionCodePattern.test(candidate.permissionCode) ||
    typeof candidate.scope !== "object" ||
    candidate.scope === null
  ) {
    return false;
  }

  if (candidate.scope.type === "institution") return true;
  return candidate.scope.type === "unit" && isUuid(candidate.scope.unitId);
}

function isCurrentValidity(row: Row, now: string): boolean {
  return (
    isInstant(row.valid_from) &&
    Date.parse(row.valid_from) <= Date.parse(now) &&
    (row.valid_until === null ||
      (isInstant(row.valid_until) &&
        Date.parse(row.valid_until) > Date.parse(now) &&
        Date.parse(row.valid_until) > Date.parse(row.valid_from)))
  );
}

function validateRoleRow(
  row: unknown,
  userId: string,
  request: AuthorizationRequest,
  now: string,
): row is Row & {
  role_code: string;
  unit_assignment_id: string | null;
  valid_from: string;
  valid_until: string | null;
  approved_at: string;
  approved_by: string;
} {
  if (!isRow(row)) return false;
  return (
    row.auth_user_id === userId &&
    typeof row.role_code === "string" &&
    isRoleCode(row.role_code) &&
    row.is_approved === true &&
    isInstant(row.approved_at) &&
    Date.parse(row.approved_at) <= Date.parse(now) &&
    isUuid(row.approved_by) &&
    row.scope_type === request.scope.type &&
    (request.scope.type === "unit"
      ? row.unit_id === request.scope.unitId && isUuid(row.unit_assignment_id)
      : row.unit_id === null && row.unit_assignment_id === null) &&
    isCurrentValidity(row, now)
  );
}

function validateMembershipRow(
  row: unknown,
  userId: string,
  unitId: string,
  expectedIds: ReadonlySet<string>,
): row is Row & { assignment_id: string; ended_at: null } {
  return (
    isRow(row) &&
    isUuid(row.assignment_id) &&
    expectedIds.has(row.assignment_id) &&
    row.auth_user_id === userId &&
    row.unit_id === unitId &&
    row.ended_at === null
  );
}

function validatePermissionRow(
  row: unknown,
  request: AuthorizationRequest,
  now: string,
): row is Row & { role_code: string; approved_at: string } {
  if (!isRow(row)) return false;
  return (
    typeof row.role_code === "string" &&
    isRoleCode(row.role_code) &&
    row.permission_code === request.permissionCode &&
    row.scope_type === request.scope.type &&
    (request.scope.type === "unit"
      ? row.unit_id === request.scope.unitId
      : row.unit_id === null) &&
    row.is_approved === true &&
    isInstant(row.approved_at) &&
    Date.parse(row.approved_at) <= Date.parse(now) &&
    isUuid(row.approved_by)
  );
}

/**
 * Resolves and evaluates one permission for the authenticated Supabase session.
 * It uses only the request-scoped publishable-key server client and denies on
 * missing schema/table privileges, query errors, absent rows, or malformed data.
 * It never reads role claims from JWT/user metadata and does not replace RLS.
 */
export async function resolveCurrentUserAuthorizationWithClient(
  client: AuthorizationClient,
  request: AuthorizationRequest,
): Promise<ResolvedAuthorizationPrincipal | null> {
  try {
    if (!isValidRequest(request)) return null;

    const { data: identity, error: identityError } =
      await client.auth.getUser();
    const user = identity?.user;
    if (
      identityError ||
      !user ||
      !isUuid(user.id) ||
      (user.banned_until !== undefined &&
        user.banned_until !== null &&
        (!isInstant(user.banned_until) ||
          Date.parse(user.banned_until) > Date.now()))
    ) {
      return null;
    }

    const now = new Date().toISOString();
    let roleQuery = client
      .from("user_roles")
      .select(
        "auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,is_approved,approved_at,approved_by,valid_from,valid_until",
      )
      .eq("auth_user_id", user.id)
      .eq("scope_type", request.scope.type)
      .eq("is_approved", true)
      .lte("valid_from", now)
      .or(`valid_until.is.null,valid_until.gt.${now}`);
    roleQuery =
      request.scope.type === "unit"
        ? roleQuery.eq("unit_id", request.scope.unitId)
        : roleQuery.is("unit_id", null);
    const { data: rawRoles, error: roleError } = await roleQuery;
    if (roleError || !Array.isArray(rawRoles)) return null;
    if (
      !rawRoles.every((row: unknown) =>
        validateRoleRow(row, user.id, request, now),
      )
    ) {
      return null;
    }
    const roleRows = rawRoles as (Row & {
      role_code: string;
      unit_assignment_id: string | null;
      valid_from: string;
      valid_until: string | null;
    })[];
    if (roleRows.length === 0) return null;

    let activeUnitAssignmentIds = new Set<string>();
    if (request.scope.type === "unit") {
      const requestedUnitId = request.scope.unitId;
      const ids = [...new Set(roleRows.map((row) => row.unit_assignment_id))];
      if (!ids.every(isUuid)) return null;
      const expectedIds = new Set(ids);
      const { data: rawMemberships, error: membershipError } = await client
        .from("user_unit_assignments")
        .select("assignment_id,auth_user_id,unit_id,ended_at")
        .eq("auth_user_id", user.id)
        .eq("unit_id", requestedUnitId)
        .in("assignment_id", ids)
        .is("ended_at", null);
      if (membershipError || !Array.isArray(rawMemberships)) return null;
      if (
        !rawMemberships.every((row: unknown) =>
          validateMembershipRow(row, user.id, requestedUnitId, expectedIds),
        )
      ) {
        return null;
      }
      activeUnitAssignmentIds = new Set(
        rawMemberships.map(
          (row: { assignment_id: string }) => row.assignment_id,
        ),
      );
      if (activeUnitAssignmentIds.size === 0) return null;
    }

    const activeRoles = roleRows.filter(
      (row) =>
        request.scope.type === "institution" ||
        (row.unit_assignment_id !== null &&
          activeUnitAssignmentIds.has(row.unit_assignment_id)),
    );
    if (activeRoles.length === 0) return null;
    const roleCodes = [...new Set(activeRoles.map((row) => row.role_code))];

    let permissionQuery = client
      .from("role_permissions")
      .select(
        "role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by",
      )
      .in("role_code", roleCodes)
      .eq("permission_code", request.permissionCode)
      .eq("scope_type", request.scope.type)
      .eq("is_approved", true);
    permissionQuery =
      request.scope.type === "unit"
        ? permissionQuery.eq("unit_id", request.scope.unitId)
        : permissionQuery.is("unit_id", null);
    const { data: rawPermissions, error: permissionError } =
      await permissionQuery;
    if (permissionError || !Array.isArray(rawPermissions)) return null;
    if (
      !rawPermissions.every((row: unknown) =>
        validatePermissionRow(row, request, now),
      )
    ) {
      return null;
    }

    const authorizedRoleCodes = new Set(
      rawPermissions.map((row: { role_code: string }) => row.role_code),
    );
    const assignments: AuthorizationAssignment[] = activeRoles.map((row) => ({
      roleCode: row.role_code as AuthorizationAssignment["roleCode"],
      active: true,
      approved: true,
      scope:
        request.scope.type === "unit"
          ? { type: "unit", unitId: request.scope.unitId }
          : { type: "institution" },
      unitAssignmentId: row.unit_assignment_id,
      activeUnitAssignmentId:
        request.scope.type === "unit" &&
        row.unit_assignment_id !== null &&
        activeUnitAssignmentIds.has(row.unit_assignment_id)
          ? row.unit_assignment_id
          : null,
      validFrom: row.valid_from,
      validUntil: row.valid_until,
    }));
    const grants: AuthorizationGrant[] = rawPermissions
      .filter((row: { role_code: string }) =>
        authorizedRoleCodes.has(row.role_code),
      )
      .map((row: { role_code: string; approved_at: string }) => ({
        roleCode: row.role_code as AuthorizationGrant["roleCode"],
        permissionCode: request.permissionCode,
        active: true,
        approved: true,
        scope:
          request.scope.type === "unit"
            ? { type: "unit", unitId: request.scope.unitId }
            : { type: "institution" },
        validFrom: row.approved_at,
        validUntil: null,
      }));

    // The private brand is asserted only after the session and all source rows
    // have been resolved from this server-only request client.
    const principal = {
      serverResolved: true as const,
      subjectId: user.id,
      accountActive: true,
      assignments,
      grants,
    } as unknown as ResolvedAuthorizationPrincipal;
    return isAuthorized(principal, request, now) ? principal : null;
  } catch {
    return null;
  }
}

/** Returns a request-scoped authorization decision for the signed-in session. */
export async function isCurrentUserAuthorized(
  request: AuthorizationRequest,
): Promise<boolean> {
  try {
    const client = await createSupabaseServerActionClient();
    return (
      (await resolveCurrentUserAuthorizationWithClient(client, request)) !==
      null
    );
  } catch {
    return false;
  }
}
