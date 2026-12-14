-- Exploratory local-only M02 category catalog. This does not accept 02B,
-- define effective validity/retention, bind consumers, seed values, or grant access.

INSERT INTO public.permissions (code, description)
VALUES (
  'config.categories.read_active',
  'Exploratory unhomologated M02 candidate: read active categories for a specifically approved unit and flow only.'
), (
  'config.categories.manage',
  'Exploratory unhomologated M02 candidate: manage the category catalog for a specifically approved unit; no access is assigned.'
);

CREATE TABLE public.config_categories (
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
  CONSTRAINT config_categories_name_nonblank_check CHECK (
    name = btrim(name)
    AND name ~ '[^[:space:]]'
    AND name !~ '^[[:space:]]|[[:space:]]$'
  ),
  CONSTRAINT config_categories_status_check CHECK (status IN ('active', 'inactive')),
  CONSTRAINT config_categories_version_positive_check CHECK (version > 0)
);

CREATE TABLE public.config_category_versions (
  category_id uuid NOT NULL
    REFERENCES public.config_categories (id)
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
  CONSTRAINT config_category_versions_pkey PRIMARY KEY (category_id, version),
  CONSTRAINT config_category_versions_previous_check CHECK (
    (version = 1 AND previous_version IS NULL)
    OR (version > 1 AND previous_version = version - 1)
  ),
  CONSTRAINT config_category_versions_version_positive_check CHECK (version > 0),
  CONSTRAINT config_category_versions_name_nonblank_check CHECK (
    name = btrim(name)
    AND name ~ '[^[:space:]]'
    AND name !~ '^[[:space:]]|[[:space:]]$'
  ),
  CONSTRAINT config_category_versions_status_check CHECK (status IN ('active', 'inactive'))
);

CREATE INDEX config_categories_unit_status_idx
  ON public.config_categories (unit_id, status);

COMMENT ON TABLE public.config_categories IS
  'Exploratory local M02 category candidate only. Source, consumers, effective validity, retention and access remain unapproved; no seeds or API privileges are provided.';
COMMENT ON TABLE public.config_category_versions IS
  'Append-only technical snapshots for exploratory category candidates. Timestamp is audit metadata only and does not define effective validity or retention.';

CREATE FUNCTION private.sigs_guard_config_category_write()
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
    RAISE EXCEPTION 'Authenticated actor required for category changes.'
      USING ERRCODE = '23502';
  END IF;

  IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
    RAISE EXCEPTION 'Physical category deletion is prohibited.'
      USING ERRCODE = '42501';
  END IF;

  SELECT unit.status = 'active'
    INTO unit_is_active
    FROM public.units AS unit
    WHERE unit.id = NEW.unit_id
    FOR SHARE;

  IF unit_is_active IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Category changes require an active unit.'
      USING ERRCODE = '23514';
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.id := gen_random_uuid();
    NEW.version := 1;
    NEW.created_by := authenticated_actor_id;
    NEW.updated_by := authenticated_actor_id;
    NEW.created_at := transaction_timestamp();
    NEW.updated_at := NEW.created_at;
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
    OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
    OR NEW.created_by IS DISTINCT FROM OLD.created_by
    OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Category identity, scope and creation provenance are immutable.'
      USING ERRCODE = '42501';
  END IF;

  IF OLD.status = 'inactive' AND NEW.status = 'active' THEN
    RAISE EXCEPTION 'Category reactivation requires D00-09 approval.'
      USING ERRCODE = '23514';
  END IF;

  NEW.version := OLD.version + 1;
  NEW.updated_by := authenticated_actor_id;
  NEW.updated_at := transaction_timestamp();
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_record_config_category_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.config_category_versions (
    category_id,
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

CREATE FUNCTION private.sigs_block_config_category_version_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RAISE EXCEPTION 'Category history is append-only.'
    USING ERRCODE = '42501';
END;
$function$;

CREATE TRIGGER config_categories_guard_write
  BEFORE INSERT OR UPDATE OR DELETE ON public.config_categories
  FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_config_category_write();
CREATE TRIGGER config_categories_block_truncate
  BEFORE TRUNCATE ON public.config_categories
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_guard_config_category_write();
CREATE TRIGGER config_categories_record_version
  AFTER INSERT OR UPDATE ON public.config_categories
  FOR EACH ROW EXECUTE FUNCTION private.sigs_record_config_category_version();
CREATE TRIGGER config_category_versions_block_update_delete
  BEFORE UPDATE OR DELETE ON public.config_category_versions
  FOR EACH ROW EXECUTE FUNCTION private.sigs_block_config_category_version_mutation();
CREATE TRIGGER config_category_versions_block_truncate
  BEFORE TRUNCATE ON public.config_category_versions
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_config_category_version_mutation();

ALTER TABLE public.config_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.config_categories FORCE ROW LEVEL SECURITY;
ALTER TABLE public.config_category_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.config_category_versions FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.config_categories, public.config_category_versions
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_guard_config_category_write()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_record_config_category_version()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_block_config_category_version_mutation()
  FROM PUBLIC, anon, authenticated, service_role;
