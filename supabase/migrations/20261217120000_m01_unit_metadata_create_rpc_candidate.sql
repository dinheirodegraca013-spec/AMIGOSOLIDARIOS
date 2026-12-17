-- M01 candidate creation path. Institutional authorization and API execution
-- remain closed pending approval of authority and the field allowlist.
CREATE FUNCTION private.sigs_assert_unit_metadata_create()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); authorized boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  SELECT true INTO authorized
  FROM public.user_roles AS user_role
  JOIN public.role_permissions AS role_permission
    ON role_permission.role_code = user_role.role_code
   AND role_permission.permission_code = 'institution.units.metadata.create'
   AND role_permission.scope_type = 'institution' AND role_permission.unit_id IS NULL
   AND role_permission.is_approved AND role_permission.approved_at <= statement_timestamp()
   AND role_permission.approved_by IS NOT NULL
  WHERE user_role.auth_user_id = actor
    AND user_role.scope_type = 'institution' AND user_role.unit_id IS NULL
    AND user_role.unit_assignment_id IS NULL
    AND user_role.is_approved AND user_role.approved_at <= statement_timestamp()
    AND user_role.approved_by IS NOT NULL
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  FOR SHARE OF user_role, role_permission;
  IF authorized IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved institution-scoped unit metadata creation permission is required.'
      USING ERRCODE = '42501';
  END IF;
END $function$;

CREATE FUNCTION private.sigs_unit_metadata_create(p_name text, p_code text DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE organization_id uuid; unit_id uuid;
BEGIN
  PERFORM private.sigs_assert_unit_metadata_create();
  IF p_name IS NULL OR p_name = '' OR p_name <> pg_catalog.btrim(p_name)
     OR p_name !~ '[^[:space:]]'
     OR (p_code IS NOT NULL AND (p_code = '' OR p_code <> pg_catalog.btrim(p_code)
       OR p_code !~ '[^[:space:]]')) THEN
    RAISE EXCEPTION 'Invalid unit metadata.' USING ERRCODE = '23514';
  END IF;
  SELECT organization.id INTO organization_id
  FROM public.organizations AS organization
  WHERE organization.singleton_key
  FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Singleton organization not found.' USING ERRCODE = 'P0002'; END IF;
  INSERT INTO public.units (organization_id, name, code)
  VALUES (organization_id, p_name, p_code)
  RETURNING id INTO unit_id;
  RETURN unit_id;
END $function$;

CREATE FUNCTION public.sigs_unit_metadata_create(p_name text, p_code text DEFAULT NULL)
RETURNS uuid LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT private.sigs_unit_metadata_create(p_name, p_code)
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_assert_unit_metadata_create(),
  private.sigs_unit_metadata_create(text, text),
  public.sigs_unit_metadata_create(text, text) FROM PUBLIC, anon, authenticated, service_role;

