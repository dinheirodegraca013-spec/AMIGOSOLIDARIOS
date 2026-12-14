-- Trigger helpers are internal implementation details and must not live in
-- an API-exposed schema. Trigger attachments keep their function OIDs.

ALTER FUNCTION public.prepare_unit_assignment_insert()
  SET SCHEMA private;
ALTER FUNCTION public.enforce_unit_assignment_period_update()
  SET SCHEMA private;
ALTER FUNCTION public.end_unit_assignments_on_inactivation()
  SET SCHEMA private;

REVOKE EXECUTE ON FUNCTION private.prepare_unit_assignment_insert()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION private.enforce_unit_assignment_period_update()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION private.end_unit_assignments_on_inactivation()
  FROM PUBLIC, anon, authenticated, service_role;
