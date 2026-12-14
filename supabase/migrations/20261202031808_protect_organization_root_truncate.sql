-- Preserve the institutional root even when an administrator truncates all
-- referencing tables in one statement.
CREATE FUNCTION public.prevent_organization_root_truncation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION USING
    ERRCODE = '23514',
    MESSAGE = 'the institutional root cannot be truncated';
END;
$$;

REVOKE ALL PRIVILEGES ON FUNCTION public.prevent_organization_root_truncation()
  FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER organizations_prevent_root_truncate
  BEFORE TRUNCATE ON public.organizations
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.prevent_organization_root_truncation();
