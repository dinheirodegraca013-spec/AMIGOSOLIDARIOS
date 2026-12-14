-- Local-only M02 service-catalog draft. This does not authorize operational
-- use, seed institutional values, assign permissions, or define retroactivity.

INSERT INTO public.permissions (code, description)
VALUES (
  'config.services.read_active',
  'Unhomologated M02 candidate: read active service options for an explicitly authorized unit and flow only.'
), (
  'config.services.manage',
  'Unhomologated M02 candidate: manage the service catalog for an explicitly authorized unit; no role assignment or access is granted.'
);

CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL
    REFERENCES public.units (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  name text NOT NULL,
  status text NOT NULL,
  version integer NOT NULL DEFAULT 1,
  created_by uuid NOT NULL
    REFERENCES auth.users (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  updated_by uuid NOT NULL
    REFERENCES auth.users (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT services_name_nonblank_check CHECK (
    name = btrim(name)
    AND name ~ '[^[:space:]]'
    AND name !~ '^[[:space:]]|[[:space:]]$'
  ),
  CONSTRAINT services_status_check CHECK (status IN ('active', 'inactive')),
  CONSTRAINT services_version_positive_check CHECK (version > 0)
);

CREATE TABLE public.service_versions (
  service_id uuid NOT NULL
    REFERENCES public.services (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  unit_id uuid NOT NULL
    REFERENCES public.units (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  previous_version integer,
  version integer NOT NULL,
  name text NOT NULL,
  status text NOT NULL,
  actor_id uuid NOT NULL
    REFERENCES auth.users (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  changed_at timestamptz NOT NULL,
  CONSTRAINT service_versions_pkey PRIMARY KEY (service_id, version),
  CONSTRAINT service_versions_previous_version_check CHECK (
    (version = 1 AND previous_version IS NULL)
    OR (version > 1 AND previous_version = version - 1)
  ),
  CONSTRAINT service_versions_version_positive_check CHECK (version > 0),
  CONSTRAINT service_versions_name_nonblank_check CHECK (
    name = btrim(name)
    AND name ~ '[^[:space:]]'
    AND name !~ '^[[:space:]]|[[:space:]]$'
  ),
  CONSTRAINT service_versions_status_check CHECK (status IN ('active', 'inactive'))
);

CREATE INDEX services_unit_status_idx ON public.services (unit_id, status);

COMMENT ON TABLE public.services IS
  'M02 local service catalog candidate. No seed data, API privileges, RLS policies, or operational authorization is provided.';
COMMENT ON TABLE public.service_versions IS
  'Append-only recorded versions for local service-catalog candidates, including unit scope, predecessor version, actor, and database time. Effective-date and retroactivity semantics remain pending D00-09.';
COMMENT ON COLUMN public.services.unit_id IS
  'Unit scope is explicit; no cross-unit or hierarchy-based inheritance is implied.';
COMMENT ON COLUMN public.services.version IS
  'Database-managed monotonic version; each insert/update is preserved in service_versions.';

CREATE FUNCTION private.sigs_guard_service_catalog_write()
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

  NEW.version := OLD.version + 1;
  NEW.updated_by := authenticated_actor_id;
  NEW.updated_at := transaction_timestamp();
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_record_service_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.service_versions (
    service_id,
    unit_id,
    previous_version,
    version,
    name,
    status,
    actor_id,
    changed_at
  )
  VALUES (
    NEW.id,
    NEW.unit_id,
    CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE OLD.version END,
    NEW.version,
    NEW.name,
    NEW.status,
    NEW.updated_by,
    NEW.updated_at
  );
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_block_service_version_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RAISE EXCEPTION 'Service history is append-only.'
    USING ERRCODE = '42501';
END;
$function$;

CREATE TRIGGER services_guard_write
  BEFORE INSERT OR UPDATE OR DELETE ON public.services
  FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_service_catalog_write();

CREATE TRIGGER services_block_truncate
  BEFORE TRUNCATE ON public.services
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_guard_service_catalog_write();

CREATE TRIGGER services_record_version
  AFTER INSERT OR UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION private.sigs_record_service_version();

CREATE TRIGGER service_versions_block_update_delete
  BEFORE UPDATE OR DELETE ON public.service_versions
  FOR EACH ROW EXECUTE FUNCTION private.sigs_block_service_version_mutation();

CREATE TRIGGER service_versions_block_truncate
  BEFORE TRUNCATE ON public.service_versions
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_service_version_mutation();

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services FORCE ROW LEVEL SECURITY;
ALTER TABLE public.service_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_versions FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.services, public.service_versions
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_guard_service_catalog_write()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_record_service_version()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_block_service_version_mutation()
  FROM PUBLIC, anon, authenticated, service_role;
