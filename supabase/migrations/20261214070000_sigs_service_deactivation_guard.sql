BEGIN;

CREATE OR REPLACE FUNCTION private.sigs_guard_service_catalog_write()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  authenticated_actor_id uuid := auth.uid();
  unit_is_active boolean;
BEGIN
  IF authenticated_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authenticated actor required for service catalog changes.'
      USING ERRCODE = '23502';
  END IF;

  IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
    RAISE EXCEPTION 'Physical service deletion is prohibited.'
      USING ERRCODE = '42501';
  END IF;

  SELECT unit.status = 'active'
    INTO unit_is_active
    FROM public.units AS unit
    WHERE unit.id = NEW.unit_id
    FOR SHARE;

  IF unit_is_active IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Service catalog changes require an active unit.'
      USING ERRCODE = '23514';
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.version := 1;
    NEW.created_by := authenticated_actor_id;
    NEW.updated_by := authenticated_actor_id;
    NEW.created_at := transaction_timestamp();
    NEW.updated_at := NEW.created_at;
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
    OR NEW.created_by IS DISTINCT FROM OLD.created_by
    OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Service identity, scope, and creation provenance are immutable.'
      USING ERRCODE = '42501';
  END IF;

  IF OLD.status = 'inactive' AND NEW.status = 'active' THEN
    RAISE EXCEPTION 'An inactive service cannot be reactivated.'
      USING ERRCODE = '23514';
  END IF;

  NEW.version := OLD.version + 1;
  NEW.updated_by := authenticated_actor_id;
  NEW.updated_at := transaction_timestamp();
  RETURN NEW;
END;
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_guard_service_catalog_write()
  FROM PUBLIC, anon, authenticated, service_role;

COMMIT;
