-- M06 read and transition contracts. API table privileges remain revoked;
-- access is through narrow RPCs with independent actor, AAL2 and scope checks.

CREATE OR REPLACE FUNCTION private.sigs_assert_queue_read_scope(
  p_actor_id uuid, p_unit_id uuid, p_department_id uuid
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE scope_valid boolean;
BEGIN
  IF p_actor_id IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;

  SELECT true INTO scope_valid
  FROM public.units AS unit
  JOIN public.departments AS department
    ON department.unit_id = unit.id AND department.id = p_department_id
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
  WHERE unit.id = p_unit_id AND unit.status = 'active' AND department.status = 'active'
  FOR SHARE OF unit, department, department_assignment, unit_assignment;

  IF scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Active exact unit, department, and actor assignments are required.'
      USING ERRCODE = '42501';
  END IF;

  IF (
    SELECT count(DISTINCT role_permission.permission_code)
    FROM public.user_roles AS user_role
    JOIN public.role_permissions AS role_permission
      ON role_permission.role_code = user_role.role_code
    WHERE user_role.auth_user_id = p_actor_id
      AND user_role.scope_type = 'unit' AND user_role.unit_id = p_unit_id
      AND user_role.is_approved
      AND user_role.valid_from <= statement_timestamp()
      AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
      AND EXISTS (
        SELECT 1 FROM public.user_unit_assignments AS role_assignment
        WHERE role_assignment.assignment_id = user_role.unit_assignment_id
          AND role_assignment.auth_user_id = p_actor_id
          AND role_assignment.unit_id = p_unit_id
          AND role_assignment.assigned_at <= statement_timestamp()
          AND (role_assignment.ended_at IS NULL OR role_assignment.ended_at > statement_timestamp())
      )
      AND role_permission.scope_type = 'unit' AND role_permission.unit_id = p_unit_id
      AND role_permission.is_approved
      AND role_permission.permission_code IN ('queue.entries.read', 'beneficiary.identity.read')
  ) <> 2 THEN
    RAISE EXCEPTION 'Approved unit-scoped queue read and beneficiary identity permissions are required.'
      USING ERRCODE = '42501';
  END IF;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_queue_list(
  p_unit_id uuid, p_department_id uuid
)
RETURNS TABLE (
  id uuid, case_id uuid, beneficiary_id uuid, beneficiary_name text,
  service_id uuid, service_name text, service_active boolean,
  service_department_active boolean, status text, version integer, arrived_at timestamptz
)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid();
BEGIN
  PERFORM private.sigs_assert_queue_read_scope(actor, p_unit_id, p_department_id);
  RETURN QUERY
    SELECT passage.id, passage.case_id, queue_case.beneficiary_id, beneficiary.full_name,
      passage.service_id, service.name, service.status = 'active',
      EXISTS (
        SELECT 1 FROM public.service_departments AS association
        WHERE association.unit_id = passage.unit_id AND association.department_id = passage.department_id
          AND association.service_id = passage.service_id AND association.ended_at IS NULL
      ),
      passage.status, passage.version, passage.arrived_at
    FROM public.queue_passages AS passage
    JOIN public.queue_cases AS queue_case
      ON queue_case.id = passage.case_id AND queue_case.unit_id = passage.unit_id
      AND queue_case.department_id = passage.department_id
    JOIN public.beneficiaries AS beneficiary
      ON beneficiary.id = queue_case.beneficiary_id AND beneficiary.origin_unit_id = passage.unit_id
    JOIN public.services AS service
      ON service.id = passage.service_id AND service.unit_id = passage.unit_id
    WHERE passage.unit_id = p_unit_id AND passage.department_id = p_department_id
      AND passage.status IN ('waiting', 'called', 'in_service')
    ORDER BY passage.arrived_at, passage.id LIMIT 100;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_services_for_department(
  p_unit_id uuid, p_department_id uuid
)
RETURNS TABLE (id uuid, name text, status text, version integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); scope_valid boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  SELECT true INTO scope_valid
  FROM public.units AS unit
  JOIN public.departments AS department
    ON department.unit_id = unit.id AND department.id = p_department_id
  JOIN public.user_department_assignments AS department_assignment
    ON department_assignment.unit_id = unit.id AND department_assignment.department_id = department.id
   AND department_assignment.auth_user_id = actor
   AND department_assignment.valid_from <= statement_timestamp()
   AND (department_assignment.valid_until IS NULL OR department_assignment.valid_until > statement_timestamp())
  JOIN public.user_unit_assignments AS unit_assignment
    ON unit_assignment.assignment_id = department_assignment.unit_assignment_id
   AND unit_assignment.auth_user_id = department_assignment.auth_user_id
   AND unit_assignment.unit_id = unit.id
   AND unit_assignment.assigned_at <= statement_timestamp()
   AND (unit_assignment.ended_at IS NULL OR unit_assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active' AND department.status = 'active'
  FOR SHARE OF unit, department, department_assignment, unit_assignment;
  IF scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Active exact unit, department, and actor assignments are required.' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles AS user_role
    JOIN public.role_permissions AS role_permission ON role_permission.role_code = user_role.role_code
    WHERE user_role.auth_user_id = actor AND user_role.scope_type = 'unit' AND user_role.unit_id = p_unit_id
      AND user_role.is_approved
      AND user_role.valid_from <= statement_timestamp()
      AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
      AND EXISTS (
        SELECT 1 FROM public.user_unit_assignments AS role_assignment
        WHERE role_assignment.assignment_id = user_role.unit_assignment_id
          AND role_assignment.auth_user_id = actor
          AND role_assignment.unit_id = p_unit_id
          AND role_assignment.assigned_at <= statement_timestamp()
          AND (role_assignment.ended_at IS NULL OR role_assignment.ended_at > statement_timestamp())
      )
      AND role_permission.permission_code = 'config.services.read_active'
      AND role_permission.scope_type = 'unit' AND role_permission.unit_id = p_unit_id
      AND role_permission.is_approved
  ) THEN
    RAISE EXCEPTION 'Approved active service read permission is required.' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT service.id, service.name, service.status, service.version
    FROM public.services AS service
    JOIN public.service_departments AS association
      ON association.unit_id = service.unit_id AND association.service_id = service.id
     AND association.department_id = p_department_id AND association.ended_at IS NULL
    WHERE service.unit_id = p_unit_id AND service.status = 'active'
    ORDER BY service.name, service.id;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_queue_case_detail(
  p_unit_id uuid, p_department_id uuid, p_case_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); result jsonb;
BEGIN
  PERFORM private.sigs_assert_queue_read_scope(actor, p_unit_id, p_department_id);
  SELECT jsonb_build_object(
    'case', jsonb_build_object(
      'id', queue_case.id, 'beneficiary_id', queue_case.beneficiary_id,
      'beneficiary_name', beneficiary.full_name, 'created_at', queue_case.created_at
    ),
    'passages', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', passage.id, 'service_id', passage.service_id, 'service_name', service.name,
        'service_active', service.status = 'active',
        'service_department_active', EXISTS (
          SELECT 1 FROM public.service_departments AS association
          WHERE association.unit_id = passage.unit_id AND association.department_id = passage.department_id
            AND association.service_id = passage.service_id AND association.ended_at IS NULL
        ),
        'status', passage.status, 'version', passage.version, 'arrived_at', passage.arrived_at,
        'predecessor_id', passage.predecessor_id,
        'events', COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'id', event.id, 'passage_id', event.passage_id, 'event_type', event.event_type,
            'destination_service_id', event.destination_service_id, 'occurred_at', event.occurred_at
          ) ORDER BY event.occurred_at, event.id)
          FROM public.queue_passage_events AS event WHERE event.passage_id = passage.id
        ), '[]'::jsonb)
      ) ORDER BY passage.arrived_at, passage.id)
      FROM public.queue_passages AS passage
      JOIN public.services AS service ON service.unit_id = passage.unit_id AND service.id = passage.service_id
      WHERE passage.case_id = queue_case.id AND passage.unit_id = p_unit_id
        AND passage.department_id = p_department_id
    ), '[]'::jsonb)
  ) INTO result
  FROM public.queue_cases AS queue_case
  JOIN public.beneficiaries AS beneficiary
    ON beneficiary.id = queue_case.beneficiary_id AND beneficiary.origin_unit_id = queue_case.unit_id
  WHERE queue_case.id = p_case_id AND queue_case.unit_id = p_unit_id
    AND queue_case.department_id = p_department_id;
  RETURN result;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_queue_transition_case(
  p_unit_id uuid, p_department_id uuid, p_case_id uuid, p_expected_version integer,
  p_action text, p_destination_service_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); current_row public.queue_passages%ROWTYPE; next_id uuid; result_version integer;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  PERFORM private.sigs_assert_queue_actor_department_scope(actor, p_unit_id, p_department_id);
  SELECT passage.* INTO current_row
  FROM public.queue_passages AS passage
  WHERE passage.case_id = p_case_id AND passage.unit_id = p_unit_id
    AND passage.department_id = p_department_id
  ORDER BY passage.arrived_at DESC, passage.id DESC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Queue case not found.' USING ERRCODE = 'P0002'; END IF;
  IF current_row.version <> p_expected_version THEN
    RAISE EXCEPTION 'Queue passage version conflict.' USING ERRCODE = '40001', DETAIL = current_row.version::text;
  END IF;
  next_id := private.sigs_queue_transition(
    current_row.id, p_expected_version, p_action, p_destination_service_id
  );
  result_version := CASE WHEN p_action = 'transfer' THEN 1 ELSE p_expected_version + 1 END;
  RETURN jsonb_build_object(
    'passage_id', current_row.id, 'next_passage_id', next_id, 'version', result_version
  );
END $function$;

CREATE OR REPLACE FUNCTION public.sigs_queue_list(p_unit_id uuid, p_department_id uuid)
RETURNS TABLE (
  id uuid, case_id uuid, beneficiary_id uuid, beneficiary_name text,
  service_id uuid, service_name text, service_active boolean,
  service_department_active boolean, status text, version integer, arrived_at timestamptz
)
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT * FROM private.sigs_queue_list(p_unit_id, p_department_id)
$function$;

CREATE OR REPLACE FUNCTION public.sigs_services_for_department(p_unit_id uuid, p_department_id uuid)
RETURNS TABLE (id uuid, name text, status text, version integer)
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT * FROM private.sigs_services_for_department(p_unit_id, p_department_id)
$function$;

CREATE OR REPLACE FUNCTION public.sigs_queue_case_detail(p_unit_id uuid, p_department_id uuid, p_case_id uuid)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT private.sigs_queue_case_detail(p_unit_id, p_department_id, p_case_id)
$function$;

CREATE OR REPLACE FUNCTION public.sigs_queue_transition_case(
  p_unit_id uuid, p_department_id uuid, p_case_id uuid, p_expected_version integer,
  p_action text, p_destination_service_id uuid DEFAULT NULL
)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT private.sigs_queue_transition_case(
    p_unit_id, p_department_id, p_case_id, p_expected_version, p_action, p_destination_service_id
  )
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_assert_queue_read_scope(uuid, uuid, uuid),
  private.sigs_queue_list(uuid, uuid), private.sigs_queue_case_detail(uuid, uuid, uuid),
  private.sigs_queue_transition_case(uuid, uuid, uuid, integer, text, uuid),
  private.sigs_services_for_department(uuid, uuid), public.sigs_services_for_department(uuid, uuid),
  public.sigs_queue_list(uuid, uuid), public.sigs_queue_case_detail(uuid, uuid, uuid),
  public.sigs_queue_transition_case(uuid, uuid, uuid, integer, text, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
