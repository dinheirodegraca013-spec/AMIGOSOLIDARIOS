-- Candidate-only M07 authorization guard. API execution remains revoked.

CREATE OR REPLACE FUNCTION private.sigs_request_create(
  p_unit_id uuid,
  p_beneficiary_id uuid,
  p_form_id text,
  p_form_version integer,
  p_referral text,
  p_equipment_requested text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  request_id uuid;
  scope_valid boolean;
  manage_permission_valid boolean;
  identity_permission_valid boolean;
  beneficiary_valid boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;

  SELECT true INTO scope_valid
  FROM public.units AS unit
  JOIN public.user_unit_assignments AS assignment
    ON assignment.unit_id = unit.id
   AND assignment.auth_user_id = actor
   AND assignment.assigned_at <= statement_timestamp()
   AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active'
  FOR SHARE OF unit, assignment;
  IF scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'An active unit and assignment are required.'
      USING ERRCODE = '42501';
  END IF;

  SELECT true INTO manage_permission_valid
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
   AND role_permission.permission_code = 'requests.records.manage'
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
  IF manage_permission_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped request management permission is required.'
      USING ERRCODE = '42501';
  END IF;

  SELECT true INTO identity_permission_valid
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
  IF identity_permission_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped beneficiary identity permission is required.'
      USING ERRCODE = '42501';
  END IF;

  SELECT true INTO beneficiary_valid
  FROM public.beneficiaries AS beneficiary
  WHERE beneficiary.id = p_beneficiary_id
    AND beneficiary.origin_unit_id = p_unit_id
  FOR SHARE OF beneficiary;
  IF beneficiary_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'A same-unit beneficiary is required.'
      USING ERRCODE = '42501';
  END IF;

  IF p_form_id IS NULL
     OR p_form_id NOT IN ('F01','F02','F03','F04','F05','F06','F07','F08')
     OR p_form_version IS DISTINCT FROM 1
     OR (p_referral IS NOT NULL AND (
       p_referral = '' OR p_referral <> pg_catalog.btrim(p_referral)
       OR p_referral !~ '[^[:space:]]' OR pg_catalog.char_length(p_referral) > 200
     ))
     OR (p_form_id = 'F08') IS DISTINCT FROM (p_equipment_requested IS NOT NULL)
     OR (p_equipment_requested IS NOT NULL AND (
       p_equipment_requested = ''
       OR p_equipment_requested <> pg_catalog.btrim(p_equipment_requested)
       OR p_equipment_requested !~ '[^[:space:]]'
       OR pg_catalog.char_length(p_equipment_requested) > 200
     )) THEN
    RAISE EXCEPTION 'Invalid request form payload.' USING ERRCODE = '23514';
  END IF;

  INSERT INTO public.requests (
    unit_id, beneficiary_id, form_id, form_version, referral,
    equipment_requested, status, created_by
  ) VALUES (
    p_unit_id, p_beneficiary_id, p_form_id, p_form_version, p_referral,
    p_equipment_requested, 'open', actor
  ) RETURNING id INTO request_id;

  INSERT INTO public.request_events (
    request_id, unit_id, event_type, previous_status, next_status, actor_id
  ) VALUES (request_id, p_unit_id, 'created', NULL, 'open', actor);

  RETURN request_id;
END
$function$;

CREATE OR REPLACE FUNCTION public.sigs_request_create(
  p_unit_id uuid,
  p_beneficiary_id uuid,
  p_form_id text,
  p_form_version integer,
  p_referral text,
  p_equipment_requested text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN private.sigs_request_create(
    p_unit_id, p_beneficiary_id, p_form_id, p_form_version,
    p_referral, p_equipment_requested
  );
END
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_request_create(uuid, uuid, text, integer, text, text)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION public.sigs_request_create(uuid, uuid, text, integer, text, text)
  FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON FUNCTION private.sigs_request_create(uuid, uuid, text, integer, text, text) IS
  'Local M07 candidate: atomic request + initial event with independent AAL2, unit assignment, exact approved permissions, and beneficiary scope checks; API execution remains closed pending institutional approval.';
