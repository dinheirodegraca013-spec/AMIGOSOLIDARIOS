-- DEV/Preview only: apply separately after independent review and rollback-only verification.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, service_role;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE TABLE private.sigs_auth_recovery_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  session_id text NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '10 minutes'),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'claimed'))
);
ALTER TABLE private.sigs_auth_recovery_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.sigs_auth_recovery_grants FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, DELETE ON private.sigs_auth_recovery_grants TO authenticated;
GRANT INSERT (user_id, session_id) ON private.sigs_auth_recovery_grants TO authenticated;
GRANT UPDATE (status) ON private.sigs_auth_recovery_grants TO authenticated;

CREATE POLICY sigs_recovery_select ON private.sigs_auth_recovery_grants
  FOR SELECT TO authenticated USING (
    user_id = auth.uid() AND session_id = (auth.jwt() ->> 'session_id')
  );
CREATE POLICY sigs_recovery_insert ON private.sigs_auth_recovery_grants
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() IS NOT NULL AND user_id = auth.uid()
    AND session_id = (auth.jwt() ->> 'session_id') AND status = 'active'
  );
CREATE POLICY sigs_recovery_update ON private.sigs_auth_recovery_grants
  FOR UPDATE TO authenticated USING (
    user_id = auth.uid() AND session_id = (auth.jwt() ->> 'session_id')
    AND status = 'active' AND expires_at > now()
  ) WITH CHECK (
    user_id = auth.uid() AND session_id = (auth.jwt() ->> 'session_id')
    AND status = 'claimed'
  );
CREATE POLICY sigs_recovery_delete ON private.sigs_auth_recovery_grants
  FOR DELETE TO authenticated USING (
    user_id = auth.uid() AND session_id = (auth.jwt() ->> 'session_id')
    AND (status = 'claimed' OR expires_at <= now())
  );

-- Delete only expired grants across sessions without exposing their rows under RLS.
CREATE FUNCTION private.sigs_recovery_prune_expired() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE insufficient_privilege USING MESSAGE = 'authenticated user required';
  END IF;
  DELETE FROM private.sigs_auth_recovery_grants WHERE expires_at <= now();
END;
$$;
REVOKE ALL ON FUNCTION private.sigs_recovery_prune_expired() FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION private.sigs_recovery_prune_expired() TO authenticated;

CREATE FUNCTION public.sigs_recovery_issue() RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE new_id uuid;
BEGIN
  PERFORM private.sigs_recovery_prune_expired();
  INSERT INTO private.sigs_auth_recovery_grants (user_id, session_id)
  VALUES (auth.uid(), auth.jwt() ->> 'session_id') RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;

CREATE FUNCTION public.sigs_recovery_claim(grant_id uuid) RETURNS boolean
LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  WITH claimed AS (
    UPDATE private.sigs_auth_recovery_grants SET status = 'claimed'
    WHERE id = grant_id AND user_id = auth.uid()
      AND session_id = (auth.jwt() ->> 'session_id')
      AND status = 'active' AND expires_at > now()
    RETURNING id
  ) SELECT EXISTS (SELECT 1 FROM claimed);
$$;

CREATE FUNCTION public.sigs_recovery_consume(grant_id uuid) RETURNS boolean
LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  WITH removed AS (
    DELETE FROM private.sigs_auth_recovery_grants
    WHERE id = grant_id AND user_id = auth.uid()
      AND session_id = (auth.jwt() ->> 'session_id') AND status = 'claimed'
    RETURNING id
  ) SELECT EXISTS (SELECT 1 FROM removed);
$$;

REVOKE ALL ON FUNCTION public.sigs_recovery_issue() FROM PUBLIC, anon, service_role;
REVOKE ALL ON FUNCTION public.sigs_recovery_claim(uuid) FROM PUBLIC, anon, service_role;
REVOKE ALL ON FUNCTION public.sigs_recovery_consume(uuid) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.sigs_recovery_issue() TO authenticated;
GRANT EXECUTE ON FUNCTION public.sigs_recovery_claim(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sigs_recovery_consume(uuid) TO authenticated;
