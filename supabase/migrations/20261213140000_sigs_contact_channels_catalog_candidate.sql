-- Local-only M02 contact-channel catalog candidate. Labels are draft options,
-- not institutionally approved or available for institutional use. No type
-- taxonomy, seed values, role mappings, grants, policies, or assignments are defined.

INSERT INTO public.permissions (code, description)
VALUES (
  'config.contact_channels.read_active',
  'Unhomologated M02 candidate: read active contact-channel draft labels for an explicitly authorized unit; no access is granted.'
), (
  'config.contact_channels.manage',
  'Unhomologated M02 candidate: manage local contact-channel draft labels for an explicitly authorized unit; no role assignment or access is granted.'
);

CREATE TABLE public.contact_channels (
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
  CONSTRAINT contact_channels_name_nonblank_check CHECK (
    name = btrim(name)
    AND name ~ '[^[:space:]]'
    AND name !~ '^[[:space:]]|[[:space:]]$'
  ),
  CONSTRAINT contact_channels_status_check CHECK (status IN ('active', 'inactive')),
  CONSTRAINT contact_channels_version_positive_check CHECK (version > 0)
);

CREATE TABLE public.contact_channel_versions (
  contact_channel_id uuid NOT NULL
    REFERENCES public.contact_channels (id)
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
  CONSTRAINT contact_channel_versions_pkey PRIMARY KEY (contact_channel_id, version),
  CONSTRAINT contact_channel_versions_previous_version_check CHECK (
    (version = 1 AND previous_version IS NULL)
    OR (version > 1 AND previous_version = version - 1)
  ),
  CONSTRAINT contact_channel_versions_version_positive_check CHECK (version > 0),
  CONSTRAINT contact_channel_versions_name_nonblank_check CHECK (
    name = btrim(name)
    AND name ~ '[^[:space:]]'
    AND name !~ '^[[:space:]]|[[:space:]]$'
  ),
  CONSTRAINT contact_channel_versions_status_check CHECK (status IN ('active', 'inactive'))
);

CREATE INDEX contact_channels_unit_status_idx
  ON public.contact_channels (unit_id, status);

COMMENT ON TABLE public.contact_channels IS
  'M02 local contact-channel catalog candidate. Names are unapproved draft labels, unavailable for institutional use; no type taxonomy, seed data, API privileges, RLS policies, or operational authorization is provided.';
COMMENT ON TABLE public.contact_channel_versions IS
  'Append-only snapshots for local contact-channel catalog candidates, including unit scope, predecessor version, actor, and database time. Effective-date, retroactivity, and reactivation semantics remain pending D00-09.';
COMMENT ON COLUMN public.contact_channels.unit_id IS
  'Unit scope is explicit; no cross-unit or hierarchy-based inheritance is implied.';
COMMENT ON COLUMN public.contact_channels.version IS
  'Database-managed monotonic version; each insert/update is preserved in contact_channel_versions.';

CREATE FUNCTION private.sigs_guard_contact_channel_write()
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
    RAISE EXCEPTION 'Authenticated actor required for contact-channel catalog changes.'
      USING ERRCODE = '23502';
  END IF;

  IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
    RAISE EXCEPTION 'Physical contact-channel deletion is prohibited.'
      USING ERRCODE = '42501';
  END IF;

  IF TG_OP = 'UPDATE' AND (
    NEW.id IS DISTINCT FROM OLD.id
    OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
    OR NEW.created_by IS DISTINCT FROM OLD.created_by
    OR NEW.created_at IS DISTINCT FROM OLD.created_at
  ) THEN
    RAISE EXCEPTION 'Contact-channel identity, scope, and creation provenance are immutable.'
      USING ERRCODE = '42501';
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.status = 'inactive' AND NEW.status = 'active' THEN
    RAISE EXCEPTION 'Inactive contact channels cannot be reactivated before D00-09.'
      USING ERRCODE = '23514';
  END IF;

  SELECT unit.status = 'active'
    INTO unit_is_active
    FROM public.units AS unit
    WHERE unit.id = NEW.unit_id
    FOR SHARE;

  IF unit_is_active IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Contact-channel catalog changes require an active unit.'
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

  NEW.version := OLD.version + 1;
  NEW.updated_by := authenticated_actor_id;
  NEW.updated_at := transaction_timestamp();
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_record_contact_channel_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.contact_channel_versions (
    contact_channel_id,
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

CREATE FUNCTION private.sigs_block_contact_channel_version_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RAISE EXCEPTION 'Contact-channel history is append-only.'
    USING ERRCODE = '42501';
END;
$function$;

CREATE TRIGGER contact_channels_guard_write
  BEFORE INSERT OR UPDATE OR DELETE ON public.contact_channels
  FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_contact_channel_write();
CREATE TRIGGER contact_channels_block_truncate
  BEFORE TRUNCATE ON public.contact_channels
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_guard_contact_channel_write();
CREATE TRIGGER contact_channels_record_version
  AFTER INSERT OR UPDATE ON public.contact_channels
  FOR EACH ROW EXECUTE FUNCTION private.sigs_record_contact_channel_version();
CREATE TRIGGER contact_channel_versions_block_update_delete
  BEFORE UPDATE OR DELETE ON public.contact_channel_versions
  FOR EACH ROW EXECUTE FUNCTION private.sigs_block_contact_channel_version_mutation();
CREATE TRIGGER contact_channel_versions_block_truncate
  BEFORE TRUNCATE ON public.contact_channel_versions
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_contact_channel_version_mutation();

ALTER TABLE public.contact_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_channels FORCE ROW LEVEL SECURITY;
ALTER TABLE public.contact_channel_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_channel_versions FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.contact_channels, public.contact_channel_versions
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_guard_contact_channel_write()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_record_contact_channel_version()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_block_contact_channel_version_mutation()
  FROM PUBLIC, anon, authenticated, service_role;
