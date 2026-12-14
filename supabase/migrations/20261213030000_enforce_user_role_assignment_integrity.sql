-- Give PostgreSQL a unique target for the membership period, user, and unit.
CREATE UNIQUE INDEX user_unit_assignments_period_user_unit_unique
  ON public.user_unit_assignments (assignment_id, auth_user_id, unit_id);

ALTER TABLE public.user_roles
  ADD COLUMN unit_assignment_id uuid,
  ADD COLUMN is_approved boolean NOT NULL DEFAULT false,
  ADD COLUMN approved_at timestamptz,
  ADD COLUMN approved_by uuid REFERENCES auth.users (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  DROP CONSTRAINT user_roles_scope_check,
  ADD CONSTRAINT user_roles_scope_check CHECK (
    (scope_type = 'institution' AND unit_id IS NULL AND unit_assignment_id IS NULL)
    OR (scope_type = 'unit' AND unit_id IS NOT NULL AND unit_assignment_id IS NOT NULL)
  ),
  ADD CONSTRAINT user_roles_approval_metadata_check CHECK (
    (is_approved AND approved_at IS NOT NULL AND approved_by IS NOT NULL)
    OR (NOT is_approved AND approved_at IS NULL AND approved_by IS NULL)
  ),
  ADD CONSTRAINT user_roles_unit_assignment_fkey
    FOREIGN KEY (unit_assignment_id, auth_user_id, unit_id)
    REFERENCES public.user_unit_assignments (assignment_id, auth_user_id, unit_id)
    ON UPDATE RESTRICT ON DELETE RESTRICT;

CREATE INDEX user_roles_unit_assignment_id_idx ON public.user_roles (unit_assignment_id);
CREATE INDEX user_roles_approved_by_idx ON public.user_roles (approved_by);

COMMENT ON COLUMN public.user_roles.unit_assignment_id IS
  'Exact membership period for a unit role. History is retained after ending it. Authorization must verify that this same period is still active.';
