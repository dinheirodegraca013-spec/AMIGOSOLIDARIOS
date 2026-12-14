-- Public functions are API endpoints; require explicit grants for every one.
-- PUBLIC's default EXECUTE grant is global, so revoke it globally for postgres.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

-- Supabase API roles also receive function grants through schema defaults.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated, service_role;
