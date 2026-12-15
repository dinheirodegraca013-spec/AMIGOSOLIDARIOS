-- Candidate-only atomic M03 identity creation. RLS, table grants, and RPC
-- execution remain closed pending institutional approval.

CREATE FUNCTION private.sigs_assert_beneficiary_create_scope(p_unit_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor_id uuid := auth.uid();
  scope_valid boolean;
  permission_valid boolean;
BEGIN
  IF actor_id IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;

  SELECT true INTO scope_valid
  FROM public.units AS unit
  JOIN public.user_unit_assignments AS assignment
    ON assignment.unit_id = unit.id
   AND assignment.auth_user_id = actor_id
   AND assignment.assigned_at <= statement_timestamp()
   AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active'
  FOR SHARE OF unit, assignment;

  IF scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'An active unit and assignment are required.'
      USING ERRCODE = '42501';
  END IF;

  SELECT true INTO permission_valid
  FROM public.user_roles AS user_role
  JOIN public.role_permissions AS role_permission
    ON role_permission.role_code = user_role.role_code
   AND role_permission.scope_type = 'unit'
   AND role_permission.unit_id = p_unit_id
  JOIN public.user_unit_assignments AS role_assignment
    ON role_assignment.assignment_id = user_role.unit_assignment_id
   AND role_assignment.auth_user_id = user_role.auth_user_id
   AND role_assignment.unit_id = user_role.unit_id
   AND role_assignment.assigned_at <= statement_timestamp()
   AND (role_assignment.ended_at IS NULL OR role_assignment.ended_at > statement_timestamp())
  WHERE user_role.auth_user_id = actor_id
    AND user_role.scope_type = 'unit'
    AND user_role.unit_id = p_unit_id
    AND user_role.is_approved
    AND user_role.approved_at IS NOT NULL
    AND user_role.approved_at <= statement_timestamp()
    AND user_role.approved_by IS NOT NULL
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
    AND role_permission.permission_code = 'beneficiary.identity.create'
    AND role_permission.is_approved
    AND role_permission.approved_at IS NOT NULL
    AND role_permission.approved_at <= statement_timestamp()
    AND role_permission.approved_by IS NOT NULL
  FOR SHARE OF user_role, role_permission, role_assignment;

  IF permission_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped identity-create permission is required.'
      USING ERRCODE = '42501';
  END IF;
END;
$function$;

CREATE FUNCTION private.sigs_beneficiary_create(
  p_unit_id uuid,
  p_full_name text,
  p_social_name text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor_id uuid := auth.uid();
  beneficiary_id uuid;
BEGIN
  PERFORM private.sigs_assert_beneficiary_create_scope(p_unit_id);

  IF p_full_name IS NULL
     OR p_full_name <> pg_catalog.btrim(p_full_name)
     OR p_full_name !~ '[^[:space:]]'
     OR pg_catalog.char_length(p_full_name) > 200
     OR (p_social_name IS NOT NULL AND (
       p_social_name <> pg_catalog.btrim(p_social_name)
       OR p_social_name !~ '[^[:space:]]'
       OR pg_catalog.char_length(p_social_name) > 200
     )) THEN
    RAISE EXCEPTION 'Invalid minimal beneficiary identity.'
      USING ERRCODE = '23514';
  END IF;

  INSERT INTO public.beneficiaries (
    id, full_name, social_name, origin_unit_id, created_by
  ) VALUES (
    pg_catalog.gen_random_uuid(), p_full_name, p_social_name, p_unit_id, actor_id
  )
  RETURNING id INTO beneficiary_id;

  RETURN beneficiary_id;
END;
$function$;

CREATE FUNCTION public.sigs_beneficiary_create(
  p_unit_id uuid,
  p_full_name text,
  p_social_name text
)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT private.sigs_beneficiary_create(p_unit_id, p_full_name, p_social_name)
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_assert_beneficiary_create_scope(uuid)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_beneficiary_create(uuid, text, text)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION public.sigs_beneficiary_create(uuid, text, text)
  FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON FUNCTION private.sigs_beneficiary_create(uuid, text, text) IS
  'Local M03 candidate: atomic minimal identity insert with independent AAL2/RBAC/unit checks; no audit event and no API execution grant until institutional approval.';
COMMENT ON FUNCTION public.sigs_beneficiary_create(uuid, text, text) IS
  'PostgREST wrapper for the ungranted local M03 candidate; API roles cannot execute it pending institutional approval.';
