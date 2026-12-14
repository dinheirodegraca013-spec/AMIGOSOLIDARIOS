-- Store repeated user-to-unit assignment periods without deleting history.
-- Data API grants and RLS policies remain closed.

ALTER TABLE public.user_unit_assignments
  ADD COLUMN assignment_id uuid DEFAULT gen_random_uuid(),
  ADD COLUMN assigned_by uuid,
  ADD COLUMN ended_at timestamptz,
  ADD COLUMN ended_by uuid;

ALTER TABLE public.user_unit_assignments
  ALTER COLUMN assignment_id SET NOT NULL,
  DROP CONSTRAINT user_unit_assignments_pkey,
  ADD CONSTRAINT user_unit_assignments_pkey PRIMARY KEY (assignment_id),
  ADD CONSTRAINT user_unit_assignments_end_pair_check
    CHECK (
      (ended_at IS NULL AND ended_by IS NULL)
      OR (ended_at IS NOT NULL AND ended_by IS NOT NULL)
    ),
  ADD CONSTRAINT user_unit_assignments_end_after_start_check
    CHECK (ended_at IS NULL OR ended_at >= assigned_at),
  ADD CONSTRAINT user_unit_assignments_assigned_by_fkey
    FOREIGN KEY (assigned_by)
    REFERENCES auth.users (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  ADD CONSTRAINT user_unit_assignments_ended_by_fkey
    FOREIGN KEY (ended_by)
    REFERENCES auth.users (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT;

CREATE UNIQUE INDEX user_unit_assignments_one_active_pair_unique
  ON public.user_unit_assignments (auth_user_id, unit_id)
  WHERE ended_at IS NULL;

-- Keep FK checks efficient after replacing the former composite primary key.
CREATE INDEX user_unit_assignments_auth_user_id_idx
  ON public.user_unit_assignments (auth_user_id);
CREATE INDEX user_unit_assignments_assigned_by_idx
  ON public.user_unit_assignments (assigned_by);
CREATE INDEX user_unit_assignments_ended_by_idx
  ON public.user_unit_assignments (ended_by);

COMMENT ON COLUMN public.user_unit_assignments.assignment_id IS
  'Stable identity for one assignment period; a user-unit pair may have multiple historical periods.';
COMMENT ON COLUMN public.user_unit_assignments.assigned_by IS
  'Auth user who created the period; NULL is retained only for legacy rows whose actor was not recorded.';
COMMENT ON COLUMN public.user_unit_assignments.ended_at IS
  'Timestamp when this assignment period ended; NULL means currently active.';
COMMENT ON COLUMN public.user_unit_assignments.ended_by IS
  'Auth user who ended the period; NULL for active or legacy rows without an ending event.';
