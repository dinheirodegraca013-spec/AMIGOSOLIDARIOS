-- M01/01B local draft: one institutional root and its organizational units.
-- Data API access stays closed until the approved RBAC/RLS matrix exists.

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton_key boolean NOT NULL DEFAULT true,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT organizations_singleton_key_check CHECK (singleton_key),
  CONSTRAINT organizations_singleton_key_unique UNIQUE (singleton_key),
  CONSTRAINT organizations_name_nonblank_check
    CHECK (name = btrim(name) AND name ~ '[^[:space:]]')
);

COMMENT ON TABLE public.organizations IS
  'Single institutional root for this SIGS installation; not a tenant selector.';
COMMENT ON COLUMN public.organizations.singleton_key IS
  'Constant key whose uniqueness enforces exactly one organization row.';

INSERT INTO public.organizations (name)
VALUES ('Amigos Solidários')
ON CONFLICT (singleton_key) DO NOTHING;

CREATE FUNCTION public.prevent_organization_root_deletion()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION USING
    ERRCODE = '23514',
    MESSAGE = 'the institutional root cannot be deleted';
END;
$$;

CREATE TRIGGER organizations_prevent_root_deletion
  BEFORE DELETE ON public.organizations
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_organization_root_deletion();

REVOKE ALL PRIVILEGES ON FUNCTION public.prevent_organization_root_deletion()
  FROM PUBLIC, anon, authenticated, service_role;

CREATE TABLE public.units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL
    REFERENCES public.organizations (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  name text NOT NULL,
  code text,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT units_name_nonblank_check
    CHECK (name = btrim(name) AND name ~ '[^[:space:]]'),
  CONSTRAINT units_code_nonblank_check
    CHECK (code IS NULL OR (code = btrim(code) AND code ~ '[^[:space:]]')),
  CONSTRAINT units_status_check
    CHECK (status IN ('active', 'inactive'))
);

CREATE UNIQUE INDEX units_organization_code_lower_unique
  ON public.units (organization_id, lower(code))
  WHERE code IS NOT NULL;

COMMENT ON TABLE public.units IS
  'Organizational units belonging to the single Amigos Solidários root.';
COMMENT ON COLUMN public.units.code IS
  'Optional unit code; when supplied, unique without regard to letter case within the institution.';
COMMENT ON COLUMN public.units.status IS
  'Active/inactive state; inactivation preserves unit and assignment records.';

CREATE TABLE public.user_unit_assignments (
  auth_user_id uuid NOT NULL
    REFERENCES auth.users (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  unit_id uuid NOT NULL
    REFERENCES public.units (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  assigned_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT user_unit_assignments_pkey PRIMARY KEY (auth_user_id, unit_id)
);

CREATE INDEX user_unit_assignments_unit_id_idx
  ON public.user_unit_assignments (unit_id);

COMMENT ON TABLE public.user_unit_assignments IS
  'Explicit Auth-user-to-unit links; a link alone does not grant a role or permission.';

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_unit_assignments ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE
  public.organizations,
  public.units,
  public.user_unit_assignments
FROM PUBLIC, anon, authenticated, service_role;
