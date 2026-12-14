-- SIGS 01C RBAC catalog foundation.
-- This migration defines candidate catalogs only. No assignments, grants,
-- policies, or API privileges are enabled before institutional homologation.

CREATE TABLE public.roles (
  code text PRIMARY KEY,
  display_name text NOT NULL,
  is_candidate boolean NOT NULL DEFAULT false,
  CONSTRAINT roles_code_format_check
    CHECK (code ~ '^[A-Z][A-Z0-9_]{1,63}$'),
  CONSTRAINT roles_display_name_nonblank_check
    CHECK (display_name = btrim(display_name) AND display_name ~ '[^[:space:]]')
);

CREATE TABLE public.permissions (
  code text PRIMARY KEY,
  description text,
  CONSTRAINT permissions_code_format_check
    CHECK (code ~ '^[a-z][a-z0-9_.]{1,127}$'),
  CONSTRAINT permissions_description_nonblank_check
    CHECK (description IS NULL OR (description = btrim(description) AND description ~ '[^[:space:]]'))
);

CREATE TABLE public.role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_code text NOT NULL
    REFERENCES public.roles (code) ON UPDATE RESTRICT ON DELETE RESTRICT,
  permission_code text NOT NULL
    REFERENCES public.permissions (code) ON UPDATE RESTRICT ON DELETE RESTRICT,
  scope_type text NOT NULL,
  unit_id uuid REFERENCES public.units (id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  is_approved boolean NOT NULL DEFAULT false,
  approved_at timestamptz,
  approved_by uuid REFERENCES auth.users (id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT role_permissions_scope_check CHECK (
    (scope_type = 'institution' AND unit_id IS NULL)
    OR (scope_type = 'unit' AND unit_id IS NOT NULL)
  ),
  CONSTRAINT role_permissions_approval_metadata_check CHECK (
    is_approved = (approved_at IS NOT NULL AND approved_by IS NOT NULL)
  )
);

CREATE UNIQUE INDEX role_permissions_institution_unique
  ON public.role_permissions (role_code, permission_code)
  WHERE scope_type = 'institution';
CREATE UNIQUE INDEX role_permissions_unit_unique
  ON public.role_permissions (role_code, permission_code, unit_id)
  WHERE scope_type = 'unit';
CREATE INDEX role_permissions_permission_code_idx
  ON public.role_permissions (permission_code);
CREATE INDEX role_permissions_unit_id_idx
  ON public.role_permissions (unit_id);
CREATE INDEX role_permissions_approved_by_idx
  ON public.role_permissions (approved_by);

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid NOT NULL
    REFERENCES auth.users (id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  role_code text NOT NULL
    REFERENCES public.roles (code) ON UPDATE RESTRICT ON DELETE RESTRICT,
  scope_type text NOT NULL,
  unit_id uuid REFERENCES public.units (id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  valid_from timestamptz NOT NULL DEFAULT transaction_timestamp(),
  valid_until timestamptz,
  assigned_by uuid NOT NULL
    REFERENCES auth.users (id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT user_roles_scope_check CHECK (
    (scope_type = 'institution' AND unit_id IS NULL)
    OR (scope_type = 'unit' AND unit_id IS NOT NULL)
  ),
  CONSTRAINT user_roles_validity_check CHECK (
    valid_until IS NULL OR valid_until > valid_from
  )
);

CREATE INDEX user_roles_auth_user_id_idx ON public.user_roles (auth_user_id);
CREATE INDEX user_roles_role_code_idx ON public.user_roles (role_code);
CREATE INDEX user_roles_unit_id_idx ON public.user_roles (unit_id);
CREATE INDEX user_roles_assigned_by_idx ON public.user_roles (assigned_by);

COMMENT ON TABLE public.roles IS
  'Stable candidate role catalog. Role presence alone does not grant access.';
COMMENT ON COLUMN public.roles.is_candidate IS
  'Marks an unhomologated role proposal; COUNCIL_MEMBER is currently the sole candidate.';
COMMENT ON TABLE public.permissions IS
  'Permission codes explicitly named in the proposed RBAC matrix; catalog entries do not grant access.';
COMMENT ON TABLE public.role_permissions IS
  'Candidate role-to-permission mappings. Rows require explicit institutional approval and remain inaccessible through API.';
COMMENT ON TABLE public.user_roles IS
  'Explicit, time-bounded user-role assignment candidates; this foundation creates no assignments.';

INSERT INTO public.roles (code, display_name, is_candidate) VALUES
  ('SUPER_ADMIN', 'Superadministrador', false),
  ('DIRECTOR', 'Diretor', false),
  ('COUNCIL_MEMBER', 'Vereador', true),
  ('MANAGER', 'Gerente', false),
  ('RECEPTIONIST', 'Recepcionista', false),
  ('DOCTOR', 'Médico', false),
  ('NURSE', 'Enfermagem', false),
  ('PSYCHOLOGIST', 'Psicólogo', false),
  ('PHYSIOTHERAPIST', 'Fisioterapeuta', false),
  ('HOME_CARE_PSYCHOLOGIST', 'Psicólogo de atendimento domiciliar', false),
  ('HOME_CARE_PHYSIOTHERAPIST', 'Fisioterapeuta de atendimento domiciliar', false),
  ('DRIVER', 'Motorista', false),
  ('TEACHER', 'Professor', false),
  ('SOCIAL_ASSISTANCE', 'Assistência social', false),
  ('BENEFIT_OPERATOR', 'Operador de benefícios', false),
  ('INVENTORY_OPERATOR', 'Operador de estoque', false),
  ('FINANCIAL_OPERATOR', 'Operador financeiro', false),
  ('ASSET_OPERATOR', 'Operador patrimonial', false),
  ('AUDITOR', 'Auditor', false),
  ('VOLUNTEER', 'Voluntário', false);

INSERT INTO public.permissions (code) VALUES
  ('beneficiary.admin_timeline.read'),
  ('config.read_active'),
  ('document.manage'),
  ('event.participate'),
  ('incident.report'),
  ('notification.own_read'),
  ('ombudsman.case_handler'),
  ('task.self_read_update');

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE
  public.roles,
  public.permissions,
  public.role_permissions,
  public.user_roles
FROM PUBLIC, anon, authenticated, service_role;
