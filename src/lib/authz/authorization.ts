import { isRoleCode, type RoleCode } from "./roles";

/**
 * Authorization snapshots must be assembled by trusted server code after
 * authenticating the user and reading approved assignments/grants. Never build
 * one from request JSON, JWT user_metadata, or client-controlled claims.
 * PostgreSQL RLS remains the enforcement boundary for database access.
 */
export type AuthorizationScope =
  | { readonly type: "institution" }
  | { readonly type: "unit"; readonly unitId: string };

export type AuthorizationAssignment = {
  readonly roleCode: RoleCode;
  readonly active: boolean;
  readonly approved: boolean;
  readonly scope: AuthorizationScope;
  /**
   * Exact user_unit_assignments.id referenced by user_roles.unit_assignment_id;
   * institution-scoped roles must have null here.
   */
  readonly unitAssignmentId: string | null;
  /**
   * Set by the trusted resolver only when this exact user_unit_assignments.id
   * is active for the same auth_user_id + unit_id (ended_at IS NULL).
   */
  readonly activeUnitAssignmentId: string | null;
  readonly validFrom: string;
  readonly validUntil: string | null;
};

export type AuthorizationGrant = {
  readonly roleCode: RoleCode;
  readonly permissionCode: string;
  readonly active: boolean;
  readonly approved: boolean;
  readonly scope: AuthorizationScope;
  readonly validFrom: string;
  readonly validUntil: string | null;
};

declare const trustedPrincipalBrand: unique symbol;

export type ResolvedAuthorizationPrincipal = {
  /** Opaque compile-time brand; only the trusted server resolver may assert it. */
  readonly [trustedPrincipalBrand]: true;
  /** Marker supplied only by the server-side identity/authorization resolver. */
  readonly serverResolved: true;
  readonly subjectId: string;
  readonly accountActive: boolean;
  readonly assignments: readonly AuthorizationAssignment[];
  readonly grants: readonly AuthorizationGrant[];
};

export type AuthorizationRequest = {
  readonly permissionCode: string;
  readonly scope: AuthorizationScope;
};

const permissionCodePattern = /^[a-z][a-z0-9]*(?:[._][a-z][a-z0-9]*)+$/;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const rfc3339InstantPattern =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/;

function isPermissionCode(value: unknown): value is string {
  return typeof value === "string" && permissionCodePattern.test(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && uuidPattern.test(value);
}

function parseInstant(value: unknown): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const match = rfc3339InstantPattern.exec(value);
  if (!match) return null;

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
    return null;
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
  if (day < 1 || day > daysInMonth[month - 1]) return null;

  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function isValidScope(scope: unknown): scope is AuthorizationScope {
  if (typeof scope !== "object" || scope === null || !("type" in scope)) {
    return false;
  }

  if (scope.type === "institution") {
    return true;
  }

  return (
    scope.type === "unit" &&
    "unitId" in scope &&
    typeof scope.unitId === "string" &&
    scope.unitId.trim().length > 0
  );
}

function scopesMatch(
  grantScope: AuthorizationScope,
  requestScope: AuthorizationScope,
): boolean {
  if (grantScope.type !== requestScope.type) return false;

  if (grantScope.type === "institution") {
    return requestScope.type === "institution";
  }

  return (
    requestScope.type === "unit" && grantScope.unitId === requestScope.unitId
  );
}

function isWithinValidity(
  validFrom: unknown,
  validUntil: unknown,
  now: number,
): boolean {
  const startsAt = parseInstant(validFrom);
  if (startsAt === null || startsAt > now) return false;

  if (validUntil === null) return true;

  const endsAt = parseInstant(validUntil);
  return endsAt !== null && endsAt > startsAt && now < endsAt;
}

function isRoleCodeValue(value: unknown): value is RoleCode {
  return typeof value === "string" && isRoleCode(value);
}

function isApprovedActiveAssignment(
  assignment: unknown,
  scope: AuthorizationScope,
  now: number,
): boolean {
  if (typeof assignment !== "object" || assignment === null) return false;

  return (
    "roleCode" in assignment &&
    isRoleCodeValue(assignment.roleCode) &&
    "active" in assignment &&
    assignment.active === true &&
    "approved" in assignment &&
    assignment.approved === true &&
    "scope" in assignment &&
    isValidScope(assignment.scope) &&
    scopesMatch(assignment.scope, scope) &&
    (scope.type === "institution"
      ? "unitAssignmentId" in assignment && assignment.unitAssignmentId === null
      : "unitAssignmentId" in assignment &&
        "activeUnitAssignmentId" in assignment &&
        isUuid(assignment.unitAssignmentId) &&
        isUuid(assignment.activeUnitAssignmentId) &&
        assignment.unitAssignmentId === assignment.activeUnitAssignmentId) &&
    "validFrom" in assignment &&
    "validUntil" in assignment &&
    isWithinValidity(assignment.validFrom, assignment.validUntil, now)
  );
}

/**
 * Evaluates one explicit role + permission + exact scope grant.
 * No role hierarchy, metadata claims, scope wildcards, or implicit defaults
 * are recognized. Returns false for malformed or incomplete input.
 */
export function isAuthorized(
  principal: ResolvedAuthorizationPrincipal,
  request: AuthorizationRequest,
  now: string,
): boolean {
  if (
    typeof principal !== "object" ||
    principal === null ||
    principal.serverResolved !== true ||
    typeof principal.subjectId !== "string" ||
    principal.subjectId.trim().length === 0 ||
    principal.accountActive !== true ||
    !Array.isArray(principal.assignments) ||
    !Array.isArray(principal.grants) ||
    typeof request !== "object" ||
    request === null ||
    !isPermissionCode(request.permissionCode) ||
    !isValidScope(request.scope)
  ) {
    return false;
  }

  const nowMillis = parseInstant(now);
  if (nowMillis === null) return false;

  return principal.grants.some((grant) => {
    if (typeof grant !== "object" || grant === null) return false;

    if (
      !("roleCode" in grant) ||
      !isRoleCodeValue(grant.roleCode) ||
      !("permissionCode" in grant) ||
      !isPermissionCode(grant.permissionCode) ||
      grant.permissionCode !== request.permissionCode ||
      !("active" in grant) ||
      grant.active !== true ||
      !("approved" in grant) ||
      grant.approved !== true ||
      !("scope" in grant) ||
      !isValidScope(grant.scope) ||
      !scopesMatch(grant.scope, request.scope) ||
      !("validFrom" in grant) ||
      !("validUntil" in grant) ||
      !isWithinValidity(grant.validFrom, grant.validUntil, nowMillis)
    ) {
      return false;
    }

    return principal.assignments.some(
      (assignment) =>
        typeof assignment === "object" &&
        assignment !== null &&
        "roleCode" in assignment &&
        assignment.roleCode === grant.roleCode &&
        isApprovedActiveAssignment(assignment, request.scope, nowMillis),
    );
  });
}
