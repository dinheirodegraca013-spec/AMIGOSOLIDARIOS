-- Require either complete approval metadata or no approval metadata at all.
-- This migration fixes SQL CHECK three-valued-logic accepting partial NULLs.
ALTER TABLE public.role_permissions
  DROP CONSTRAINT role_permissions_approval_metadata_check,
  ADD CONSTRAINT role_permissions_approval_metadata_check CHECK (
    (is_approved AND approved_at IS NOT NULL AND approved_by IS NOT NULL)
    OR (NOT is_approved AND approved_at IS NULL AND approved_by IS NULL)
  );
