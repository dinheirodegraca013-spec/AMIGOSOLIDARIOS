DROP POLICY sigs_recovery_select ON private.sigs_auth_recovery_grants;
CREATE POLICY sigs_recovery_select ON private.sigs_auth_recovery_grants
  FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid())
    AND session_id = ((SELECT auth.jwt()) ->> 'session_id')
  );

DROP POLICY sigs_recovery_insert ON private.sigs_auth_recovery_grants;
CREATE POLICY sigs_recovery_insert ON private.sigs_auth_recovery_grants
  FOR INSERT TO authenticated WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND user_id = (SELECT auth.uid())
    AND session_id = ((SELECT auth.jwt()) ->> 'session_id')
    AND status = 'active'
  );

DROP POLICY sigs_recovery_update ON private.sigs_auth_recovery_grants;
CREATE POLICY sigs_recovery_update ON private.sigs_auth_recovery_grants
  FOR UPDATE TO authenticated USING (
    user_id = (SELECT auth.uid())
    AND session_id = ((SELECT auth.jwt()) ->> 'session_id')
    AND status = 'active'
    AND expires_at > now()
  ) WITH CHECK (
    user_id = (SELECT auth.uid())
    AND session_id = ((SELECT auth.jwt()) ->> 'session_id')
    AND status = 'claimed'
  );

DROP POLICY sigs_recovery_delete ON private.sigs_auth_recovery_grants;
CREATE POLICY sigs_recovery_delete ON private.sigs_auth_recovery_grants
  FOR DELETE TO authenticated USING (
    user_id = (SELECT auth.uid())
    AND session_id = ((SELECT auth.jwt()) ->> 'session_id')
    AND (status = 'claimed' OR expires_at <= now())
  );
