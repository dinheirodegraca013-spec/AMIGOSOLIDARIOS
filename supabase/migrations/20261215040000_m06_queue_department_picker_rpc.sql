-- Narrow picker for active departments with an exact, active user assignment.
-- API table grants stay closed until the institutional access gate is approved.
CREATE OR REPLACE FUNCTION private.sigs_queue_departments_for_actor(p_unit_id uuid)
RETURNS TABLE (id uuid, name text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid();
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  IF (
    SELECT count(DISTINCT permission.permission_code)
    FROM public.user_roles AS user_role
    JOIN public.role_permissions AS permission ON permission.role_code = user_role.role_code
    JOIN public.user_unit_assignments AS role_assignment
      ON role_assignment.assignment_id = user_role.unit_assignment_id
     AND role_assignment.auth_user_id = actor
     AND role_assignment.unit_id = p_unit_id
     AND role_assignment.assigned_at <= statement_timestamp()
     AND (role_assignment.ended_at IS NULL OR role_assignment.ended_at > statement_timestamp())
    WHERE user_role.auth_user_id = actor
      AND user_role.scope_type = 'unit' AND user_role.unit_id = p_unit_id
      AND user_role.is_approved
      AND user_role.valid_from <= statement_timestamp()
      AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
      AND permission.scope_type = 'unit' AND permission.unit_id = p_unit_id
      AND permission.is_approved
      AND permission.permission_code IN ('queue.entries.read', 'beneficiary.identity.read')
  ) <> 2 THEN
    RAISE EXCEPTION 'Approved unit-scoped queue and identity read permissions are required.'
      USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT DISTINCT department.id, department.name
    FROM public.units AS unit
    JOIN public.user_unit_assignments AS unit_assignment
      ON unit_assignment.unit_id = unit.id AND unit_assignment.auth_user_id = actor
     AND unit_assignment.assigned_at <= statement_timestamp()
     AND (unit_assignment.ended_at IS NULL OR unit_assignment.ended_at > statement_timestamp())
    JOIN public.user_department_assignments AS department_assignment
      ON department_assignment.unit_assignment_id = unit_assignment.assignment_id
     AND department_assignment.auth_user_id = actor
     AND department_assignment.unit_id = unit.id
     AND department_assignment.valid_from <= statement_timestamp()
     AND (department_assignment.valid_until IS NULL OR department_assignment.valid_until > statement_timestamp())
    JOIN public.departments AS department
      ON department.id = department_assignment.department_id
     AND department.unit_id = unit.id AND department.status = 'active'
    WHERE unit.id = p_unit_id AND unit.status = 'active'
    ORDER BY department.name, department.id;
END
$function$;

CREATE OR REPLACE FUNCTION public.sigs_queue_departments_for_actor(p_unit_id uuid)
RETURNS TABLE (id uuid, name text)
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT * FROM private.sigs_queue_departments_for_actor(p_unit_id)
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_queue_departments_for_actor(uuid),
  public.sigs_queue_departments_for_actor(uuid)
  FROM PUBLIC, anon, authenticated, service_role;
