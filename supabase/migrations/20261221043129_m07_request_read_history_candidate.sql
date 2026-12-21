-- Candidate-only M07 metadata/history reads. No role mappings or table grants.
-- Direct reads remain disabled; both public RPCs repeat unit-scoped RBAC checks.

CREATE FUNCTION private.sigs_assert_request_reader(p_unit_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  unit_scope_valid boolean;
  request_read_valid boolean;
  identity_read_valid boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2'
     OR p_unit_id IS NULL THEN
    RAISE EXCEPTION 'AAL2 actor and unit are required.' USING ERRCODE = '42501';
  END IF;

  SELECT true INTO unit_scope_valid
  FROM public.units AS unit
  JOIN public.user_unit_assignments AS assignment
    ON assignment.unit_id = unit.id
   AND assignment.auth_user_id = actor
   AND assignment.assigned_at <= statement_timestamp()
   AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active'
  FOR SHARE OF unit, assignment;
  IF unit_scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'An active unit assignment is required.' USING ERRCODE = '42501';
  END IF;

  SELECT true INTO request_read_valid
  FROM public.user_roles AS user_role
  JOIN public.user_unit_assignments AS assignment
    ON assignment.assignment_id = user_role.unit_assignment_id
   AND assignment.auth_user_id = user_role.auth_user_id
   AND assignment.unit_id = user_role.unit_id
   AND assignment.assigned_at <= statement_timestamp()
   AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  JOIN public.role_permissions AS role_permission
    ON role_permission.role_code = user_role.role_code
   AND role_permission.scope_type = 'unit'
   AND role_permission.unit_id = p_unit_id
   AND role_permission.permission_code = 'requests.records.read'
   AND role_permission.is_approved
   AND role_permission.approved_at IS NOT NULL
   AND role_permission.approved_at <= statement_timestamp()
   AND role_permission.approved_by IS NOT NULL
  WHERE user_role.auth_user_id = actor
    AND user_role.scope_type = 'unit'
    AND user_role.unit_id = p_unit_id
    AND user_role.is_approved
    AND user_role.approved_at IS NOT NULL
    AND user_role.approved_at <= statement_timestamp()
    AND user_role.approved_by IS NOT NULL
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  FOR SHARE OF user_role, assignment, role_permission;
  IF request_read_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped request read permission is required.' USING ERRCODE = '42501';
  END IF;

  SELECT true INTO identity_read_valid
  FROM public.user_roles AS user_role
  JOIN public.user_unit_assignments AS assignment
    ON assignment.assignment_id = user_role.unit_assignment_id
   AND assignment.auth_user_id = user_role.auth_user_id
   AND assignment.unit_id = user_role.unit_id
   AND assignment.assigned_at <= statement_timestamp()
   AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  JOIN public.role_permissions AS role_permission
    ON role_permission.role_code = user_role.role_code
   AND role_permission.scope_type = 'unit'
   AND role_permission.unit_id = p_unit_id
   AND role_permission.permission_code = 'beneficiary.identity.read'
   AND role_permission.is_approved
   AND role_permission.approved_at IS NOT NULL
   AND role_permission.approved_at <= statement_timestamp()
   AND role_permission.approved_by IS NOT NULL
  WHERE user_role.auth_user_id = actor
    AND user_role.scope_type = 'unit'
    AND user_role.unit_id = p_unit_id
    AND user_role.is_approved
    AND user_role.approved_at IS NOT NULL
    AND user_role.approved_at <= statement_timestamp()
    AND user_role.approved_by IS NOT NULL
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  FOR SHARE OF user_role, assignment, role_permission;
  IF identity_read_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped beneficiary identity permission is required.' USING ERRCODE = '42501';
  END IF;
END
$function$;

CREATE FUNCTION public.sigs_requests_list(
  p_unit_id uuid,
  p_beneficiary_id uuid DEFAULT NULL,
  p_request_id uuid DEFAULT NULL,
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 25
)
RETURNS TABLE (
  id uuid,
  status text,
  form_id text,
  form_version integer,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF p_page IS NULL OR p_page < 1 OR p_page > 1000
     OR p_page_size IS NULL OR p_page_size < 1 OR p_page_size > 50 THEN
    RAISE EXCEPTION 'Invalid request page.' USING ERRCODE = '23514';
  END IF;
  PERFORM private.sigs_assert_request_reader(p_unit_id);
  RETURN QUERY
  SELECT request.id, request.status, request.form_id, request.form_version, request.created_at
  FROM public.requests AS request
  WHERE request.unit_id = p_unit_id
    AND (p_beneficiary_id IS NULL OR request.beneficiary_id = p_beneficiary_id)
    AND (p_request_id IS NULL OR request.id = p_request_id)
  ORDER BY request.created_at DESC, request.id DESC
  LIMIT p_page_size
  OFFSET ((p_page - 1) * p_page_size);
END
$function$;

CREATE FUNCTION public.sigs_request_events(
  p_unit_id uuid,
  p_request_id uuid
)
RETURNS TABLE (
  event_type text,
  previous_status text,
  next_status text,
  occurred_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  PERFORM private.sigs_assert_request_reader(p_unit_id);
  IF p_request_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.requests AS request
    WHERE request.id = p_request_id AND request.unit_id = p_unit_id
  ) THEN
    RETURN;
  END IF;
  RETURN QUERY
  SELECT event.event_type, event.previous_status, event.next_status, event.occurred_at
  FROM public.request_events AS event
  WHERE event.request_id = p_request_id AND event.unit_id = p_unit_id
  ORDER BY event.occurred_at ASC, event.id ASC;
END
$function$;

CREATE INDEX requests_unit_beneficiary_created_idx
  ON public.requests(unit_id, beneficiary_id, created_at DESC, id);

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_assert_request_reader(uuid)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION public.sigs_requests_list(uuid, uuid, uuid, integer, integer)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION public.sigs_request_events(uuid, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.sigs_requests_list(uuid, uuid, uuid, integer, integer)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.sigs_request_events(uuid, uuid)
  TO authenticated;

COMMENT ON FUNCTION public.sigs_requests_list(uuid, uuid, uuid, integer, integer) IS
  'M07 local candidate metadata read only; requires AAL2 and approved unit-scoped request + beneficiary identity read grants.';
COMMENT ON FUNCTION public.sigs_request_events(uuid, uuid) IS
  'M07 local candidate history metadata only; comments, actors and request narratives remain private.';
