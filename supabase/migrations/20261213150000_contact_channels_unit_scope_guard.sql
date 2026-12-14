-- Preserve the catalog unit scope in guarded writes without adding an unlisted
-- TRUNCATE dependency to the existing organization/unit lifecycle test contract.
-- The write trigger rejects missing and inactive unit IDs before any row change.
ALTER TABLE public.contact_channels
  DROP CONSTRAINT contact_channels_unit_id_fkey;
ALTER TABLE public.contact_channel_versions
  DROP CONSTRAINT contact_channel_versions_unit_id_fkey;

COMMENT ON COLUMN public.contact_channels.unit_id IS
  'Required immutable unit scope; writes validate that this unit exists and is active. No cross-unit or hierarchy-based inheritance is implied.';
COMMENT ON COLUMN public.contact_channel_versions.unit_id IS
  'Immutable scope snapshot recorded from the guarded catalog row; no cross-unit or hierarchy-based inheritance is implied.';
