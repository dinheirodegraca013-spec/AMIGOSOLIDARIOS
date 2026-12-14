-- Local M02 management operations for the associations consumed by M06.
CREATE FUNCTION private.sigs_assert_service_department_manager(p_unit_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE
  actor uuid := auth.uid();
BEGIN
  IF actor IS NULL OR (auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;

  PERFORM 1
  FROM public.user_roles AS user_role
  JOIN public.user_unit_assignments AS assignment
    ON assignment.assignment_id = user_role.unit_assignment_id
   AND assignment.auth_user_id = actor AND assignment.unit_id = p_unit_id
   AND assignment.assigned_at <= statement_timestamp()
   AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  JOIN public.role_permissions AS permission
    ON permission.role_code = user_role.role_code
   AND permission.scope_type = 'unit' AND permission.unit_id = p_unit_id
   AND permission.permission_code = 'config.services.departments.manage'
   AND permission.is_approved AND permission.approved_at <= statement_timestamp()
  WHERE user_role.auth_user_id = actor
    AND user_role.scope_type = 'unit' AND user_role.unit_id = p_unit_id
    AND user_role.is_approved AND user_role.approved_at <= statement_timestamp()
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  LIMIT 1 FOR SHARE OF user_role, assignment, permission;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Current association management permission required.' USING ERRCODE = '42501';
  END IF;
END
$function$;

CREATE FUNCTION private.sigs_service_department_assign(p_unit_id uuid, p_service_id uuid, p_department_id uuid)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE
  association_id uuid;
BEGIN
  PERFORM private.sigs_assert_service_department_manager(p_unit_id);

  INSERT INTO public.service_departments (unit_id, service_id, department_id)
    SELECT unit.id, service.id, department.id
    FROM public.units AS unit
    JOIN public.services AS service ON service.unit_id = unit.id AND service.id = p_service_id
    JOIN public.departments AS department ON department.unit_id = unit.id AND department.id = p_department_id
    WHERE unit.id = p_unit_id AND unit.status = 'active'
      AND service.status = 'active' AND department.status = 'active'
    FOR SHARE OF unit, service, department
    RETURNING id INTO association_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Active association scope not found.' USING ERRCODE = 'P0002';
  END IF;
  RETURN association_id;
END
$function$;

CREATE FUNCTION private.sigs_service_department_end(
  p_unit_id uuid, p_service_id uuid, p_association_id uuid, p_expected_version integer
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE
  current_version integer;
  already_ended boolean;
BEGIN
  PERFORM private.sigs_assert_service_department_manager(p_unit_id);
  IF p_expected_version IS NULL OR p_expected_version < 1 THEN
    RAISE EXCEPTION 'Positive expected version required.' USING ERRCODE = '22023';
  END IF;

  SELECT association.version, association.ended_at IS NOT NULL INTO current_version, already_ended
  FROM public.units AS unit
  JOIN public.services AS service ON service.unit_id = unit.id AND service.id = p_service_id
  JOIN public.service_departments AS association ON association.unit_id = unit.id
    AND association.service_id = service.id AND association.id = p_association_id
  JOIN public.departments AS department ON department.unit_id = unit.id AND department.id = association.department_id
  WHERE unit.id = p_unit_id AND unit.status = 'active'
    AND service.status = 'active' AND department.status = 'active'
  FOR SHARE OF unit, service, department FOR UPDATE OF association;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'not_found', 'association_id', NULL, 'version', NULL);
  END IF;
  IF already_ended OR current_version <> p_expected_version THEN
    RETURN jsonb_build_object('status', 'conflict', 'association_id', p_association_id, 'version', current_version);
  END IF;

  -- The write guard stamps the actor and transaction time and advances version.
  UPDATE public.service_departments
    SET ended_at = transaction_timestamp(), ended_by = auth.uid()
    WHERE id = p_association_id AND unit_id = p_unit_id AND service_id = p_service_id
      AND version = p_expected_version AND ended_at IS NULL
    RETURNING version INTO STRICT current_version;
  RETURN jsonb_build_object('status', 'updated', 'association_id', p_association_id, 'version', current_version);
END
$function$;

CREATE FUNCTION public.sigs_service_department_assign(p_unit_id uuid, p_service_id uuid, p_department_id uuid)
RETURNS uuid
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT private.sigs_service_department_assign(p_unit_id, p_service_id, p_department_id)
$function$;

CREATE FUNCTION public.sigs_service_department_end(
  p_unit_id uuid, p_service_id uuid, p_association_id uuid, p_expected_version integer
)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT private.sigs_service_department_end(p_unit_id, p_service_id, p_association_id, p_expected_version)
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION
  private.sigs_assert_service_department_manager(uuid),
  private.sigs_service_department_assign(uuid, uuid, uuid), public.sigs_service_department_assign(uuid, uuid, uuid),
  private.sigs_service_department_end(uuid, uuid, uuid, integer), public.sigs_service_department_end(uuid, uuid, uuid, integer)
  FROM PUBLIC, anon, authenticated, service_role;
