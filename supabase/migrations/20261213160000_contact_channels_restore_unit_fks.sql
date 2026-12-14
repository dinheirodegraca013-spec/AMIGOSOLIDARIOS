-- Restore explicit relational integrity for contact-channel unit scopes after
-- the lifecycle fixture was updated to include these candidate child tables.
ALTER TABLE public.contact_channels
  ADD CONSTRAINT contact_channels_unit_id_fkey
  FOREIGN KEY (unit_id)
  REFERENCES public.units (id)
  ON UPDATE RESTRICT
  ON DELETE RESTRICT;

ALTER TABLE public.contact_channel_versions
  ADD CONSTRAINT contact_channel_versions_unit_id_fkey
  FOREIGN KEY (unit_id)
  REFERENCES public.units (id)
  ON UPDATE RESTRICT
  ON DELETE RESTRICT;

COMMENT ON COLUMN public.contact_channels.unit_id IS
  'Required immutable unit scope with restricted foreign-key integrity; no cross-unit or hierarchy-based inheritance is implied.';
COMMENT ON COLUMN public.contact_channel_versions.unit_id IS
  'Immutable scope snapshot with restricted foreign-key integrity, copied from the guarded catalog row; no cross-unit or hierarchy-based inheritance is implied.';
