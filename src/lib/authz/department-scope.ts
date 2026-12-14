import "server-only";

import type { createSupabaseRouteHandlerClient } from "../supabase/server";
import { createSupabaseServerActionClient } from "../supabase/server";

type Client = ReturnType<typeof createSupabaseRouteHandlerClient>;
type Row = Record<string, unknown>;

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const instantPattern =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/;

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
    year >= 1 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth[month - 1] &&
    hour <= 23 &&
    minute <= 59 &&
    second <= 59 &&
    offsetHour <= 23 &&
    offsetMinute <= 59 &&
    Number.isFinite(Date.parse(value))
  );
}

function isCurrentValidity(row: Row, nowMs: number): boolean {
  return (
    isInstant(row.valid_from) &&
    Date.parse(row.valid_from) <= nowMs &&
    (row.valid_until === null ||
      (isInstant(row.valid_until) &&
        Date.parse(row.valid_until) > nowMs &&
        Date.parse(row.valid_until) > Date.parse(row.valid_from)))
  );
}

/**
 * Checks department membership as an additional scope condition only.
 * Callers must separately resolve the explicit unit-scoped RBAC permission.
 */
export async function isUserInDepartmentWithClient(
  client: Client,
  unitId: string,
  departmentId: string,
): Promise<boolean> {
  try {
    if (!isUuid(unitId) || !isUuid(departmentId)) return false;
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
      return false;
    }

    const now = new Date().toISOString();
    const nowMs = Date.parse(now);
    const { data: rawAssignments, error: assignmentError } = await client
      .from("user_department_assignments")
      .select(
        "auth_user_id,unit_id,department_id,unit_assignment_id,valid_from,valid_until",
      )
      .eq("auth_user_id", user.id)
      .eq("unit_id", unitId)
      .eq("department_id", departmentId)
      .lte("valid_from", now)
      .or(`valid_until.is.null,valid_until.gt.${now}`);
    if (
      assignmentError ||
      !Array.isArray(rawAssignments) ||
      rawAssignments.length !== 1
    ) {
      return false;
    }
    const assignment: unknown = rawAssignments[0];
    if (
      !isRow(assignment) ||
      assignment.auth_user_id !== user.id ||
      assignment.unit_id !== unitId ||
      assignment.department_id !== departmentId ||
      !isUuid(assignment.unit_assignment_id) ||
      !isCurrentValidity(assignment, nowMs)
    ) {
      return false;
    }

    const { data: rawUnitAssignments, error: unitAssignmentError } =
      await client
        .from("user_unit_assignments")
        .select("assignment_id,auth_user_id,unit_id,ended_at")
        .eq("assignment_id", assignment.unit_assignment_id)
        .eq("auth_user_id", user.id)
        .eq("unit_id", unitId)
        .is("ended_at", null);
    if (
      unitAssignmentError ||
      !Array.isArray(rawUnitAssignments) ||
      rawUnitAssignments.length !== 1
    ) {
      return false;
    }
    const unitAssignment: unknown = rawUnitAssignments[0];
    if (
      !isRow(unitAssignment) ||
      unitAssignment.assignment_id !== assignment.unit_assignment_id ||
      unitAssignment.auth_user_id !== user.id ||
      unitAssignment.unit_id !== unitId ||
      unitAssignment.ended_at !== null
    ) {
      return false;
    }

    const { data: units, error: unitError } = await client
      .from("units")
      .select("id,status")
      .eq("id", unitId)
      .eq("status", "active");
    if (
      unitError ||
      !Array.isArray(units) ||
      units.length !== 1 ||
      !isRow(units[0]) ||
      units[0].id !== unitId ||
      units[0].status !== "active"
    ) {
      return false;
    }

    const { data: departments, error: departmentError } = await client
      .from("departments")
      .select("id,unit_id,status")
      .eq("id", departmentId)
      .eq("unit_id", unitId)
      .eq("status", "active");
    return (
      !departmentError &&
      Array.isArray(departments) &&
      departments.length === 1 &&
      isRow(departments[0]) &&
      departments[0].id === departmentId &&
      departments[0].unit_id === unitId &&
      departments[0].status === "active"
    );
  } catch {
    return false;
  }
}

/** Uses the request-scoped server action client; this does not authorize RBAC. */
export async function isCurrentUserInDepartment(
  unitId: string,
  departmentId: string,
): Promise<boolean> {
  try {
    return await isUserInDepartmentWithClient(
      await createSupabaseServerActionClient(),
      unitId,
      departmentId,
    );
  } catch {
    return false;
  }
}
