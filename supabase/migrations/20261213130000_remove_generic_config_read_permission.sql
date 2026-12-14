-- Remove the generic configuration-read code that contradicts the explicit
-- per-catalog allowlist. This migration is local-development schema history;
-- it creates no role mappings, user assignments, policies, or privileges.

BEGIN;

DO $migration$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.role_permissions
    WHERE permission_code = 'config.read_active'
  ) THEN
    RAISE EXCEPTION
      'Cannot remove config.read_active while a role-permission dependency exists.'
      USING ERRCODE = '55000';
  END IF;
END;
$migration$;

DELETE FROM public.permissions
WHERE code = 'config.read_active';

COMMIT;
