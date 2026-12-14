-- Use statement time for M06 scope validity so an assignment created earlier
-- in the same transaction is valid for a subsequent queue statement.
-- Preserve exact unit, department, service, and actor-assignment matching.
CREATE OR REPLACE FUNCTION private.sigs_assert_queue_department_scope(
  p_actor_id uuid, p_unit_id uuid, p_department_id uuid, p_service_id uuid
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE scope_valid boolean;
BEGIN
  SELECT true INTO scope_valid
  FROM public.units AS unit
  JOIN public.departments AS department
    ON department.unit_id = unit.id AND department.id = p_department_id
  JOIN public.services AS service
    ON service.unit_id = unit.id AND service.id = p_service_id
  JOIN public.service_departments AS service_department
    ON service_department.unit_id = unit.id
   AND service_department.service_id = service.id
   AND service_department.department_id = department.id
   AND service_department.ended_at IS NULL
  JOIN public.user_department_assignments AS department_assignment
    ON department_assignment.unit_id = unit.id
   AND department_assignment.department_id = department.id
   AND department_assignment.auth_user_id = p_actor_id
   AND department_assignment.valid_from <= statement_timestamp()
   AND (department_assignment.valid_until IS NULL OR department_assignment.valid_until > statement_timestamp())
  JOIN public.user_unit_assignments AS unit_assignment
    ON unit_assignment.assignment_id = department_assignment.unit_assignment_id
   AND unit_assignment.auth_user_id = department_assignment.auth_user_id
   AND unit_assignment.unit_id = unit.id
   AND unit_assignment.assigned_at <= statement_timestamp()
   AND (unit_assignment.ended_at IS NULL OR unit_assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active'
    AND department.status = 'active' AND service.status = 'active'
  FOR SHARE OF unit, department, service, service_department, department_assignment, unit_assignment;

  IF scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Active exact unit, department, service association, and actor assignments are required.'
      USING ERRCODE = '42501';
  END IF;

  IF (
    SELECT count(DISTINCT role_permission.permission_code)
    FROM public.user_roles AS user_role
    JOIN public.role_permissions AS role_permission
      ON role_permission.role_code = user_role.role_code
    WHERE user_role.auth_user_id = p_actor_id
      AND user_role.scope_type = 'unit' AND user_role.unit_id = p_unit_id
      AND user_role.valid_from <= statement_timestamp()
      AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
      AND role_permission.scope_type = 'unit' AND role_permission.unit_id = p_unit_id
      AND role_permission.is_approved
      AND role_permission.permission_code IN ('queue.entries.manage', 'beneficiary.identity.read')
  ) <> 2 THEN
    RAISE EXCEPTION 'Approved unit-scoped queue and beneficiary identity permissions are required.'
      USING ERRCODE = '42501';
  END IF;
END $function$;

-- CREATE OR REPLACE retains the function ACL; explicitly keep API execution closed.
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_assert_queue_department_scope(uuid, uuid, uuid, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
