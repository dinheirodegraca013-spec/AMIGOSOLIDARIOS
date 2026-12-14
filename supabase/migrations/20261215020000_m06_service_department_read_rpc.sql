-- Local M06/M02 candidate: return the service/department picker through one
-- narrow RPC so the application never needs direct SELECT on the association.
-- API execution remains closed until the institutional permission gate opens.

CREATE OR REPLACE FUNCTION private.sigs_service_department_catalog(
  p_unit_id uuid,
  p_service_id uuid,
  p_include_inactive boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  can_read boolean;
  can_manage boolean;
  service_status text;
  result jsonb;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.user_unit_assignments AS assignment
    WHERE assignment.auth_user_id = actor
      AND assignment.unit_id = p_unit_id
      AND assignment.assigned_at <= statement_timestamp()
      AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  ) INTO can_read;
  IF can_read IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Active exact unit assignment is required.' USING ERRCODE = '42501';
  END IF;

  SELECT
    COALESCE(bool_or(permission.permission_code = 'config.services.read_active'), false),
    COALESCE(bool_or(permission.permission_code = 'config.services.manage'), false)
  INTO can_read, can_manage
  FROM public.user_roles AS user_role
  JOIN public.role_permissions AS permission
    ON permission.role_code = user_role.role_code
   AND permission.scope_type = 'unit'
   AND permission.unit_id = p_unit_id
   AND permission.is_approved
  JOIN public.user_unit_assignments AS role_assignment
    ON role_assignment.assignment_id = user_role.unit_assignment_id
   AND role_assignment.auth_user_id = actor
   AND role_assignment.unit_id = p_unit_id
   AND role_assignment.assigned_at <= statement_timestamp()
   AND (role_assignment.ended_at IS NULL OR role_assignment.ended_at > statement_timestamp())
  WHERE user_role.auth_user_id = actor
    AND user_role.scope_type = 'unit'
    AND user_role.unit_id = p_unit_id
    AND user_role.is_approved
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
    AND permission.permission_code IN ('config.services.read_active', 'config.services.manage');

  IF NOT can_read AND NOT can_manage THEN
    RAISE EXCEPTION 'Approved service catalog permission is required.' USING ERRCODE = '42501';
  END IF;
  IF p_include_inactive AND NOT can_manage THEN
    RAISE EXCEPTION 'Service management permission is required for inactive catalog data.' USING ERRCODE = '42501';
  END IF;

  SELECT service.status INTO service_status
  FROM public.units AS unit
  JOIN public.services AS service
    ON service.unit_id = unit.id AND service.id = p_service_id
  WHERE unit.id = p_unit_id AND unit.status = 'active'
  FOR SHARE OF unit, service;

  IF service_status IS NULL OR (service_status <> 'active' AND NOT can_manage) THEN
    RAISE EXCEPTION 'Active service in the exact unit is required.' USING ERRCODE = '42501';
  END IF;

  SELECT jsonb_build_object(
    'departments', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('id', department.id, 'name', department.name)
        ORDER BY department.name, department.id)
      FROM public.departments AS department
      WHERE department.unit_id = p_unit_id AND department.status = 'active'
    ), '[]'::jsonb),
    'associations', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', association.id,
        'department_id', association.department_id,
        'assigned_at', association.assigned_at,
        'version', association.version
      ) ORDER BY association.assigned_at, association.id)
      FROM public.service_departments AS association
      JOIN public.departments AS department
        ON department.unit_id = association.unit_id
       AND department.id = association.department_id
       AND department.status = 'active'
      WHERE association.unit_id = p_unit_id
        AND association.service_id = p_service_id
        AND association.ended_at IS NULL
    ), '[]'::jsonb)
  ) INTO result;
  RETURN result;
END
$function$;

CREATE OR REPLACE FUNCTION public.sigs_service_department_catalog(
  p_unit_id uuid,
  p_service_id uuid,
  p_include_inactive boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT private.sigs_service_department_catalog(p_unit_id, p_service_id, p_include_inactive)
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_service_department_catalog(uuid, uuid, boolean),
  public.sigs_service_department_catalog(uuid, uuid, boolean)
  FROM PUBLIC, anon, authenticated, service_role;
