BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;
SELECT plan(2);

SELECT is(
  (SELECT count(*)::integer
   FROM pg_policies
   WHERE schemaname = 'private'
     AND tablename = 'sigs_auth_recovery_grants'),
  4,
  'all four recovery grant policies remain installed'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_policies AS policies
    CROSS JOIN LATERAL (
      VALUES (policies.qual), (policies.with_check)
    ) AS expressions(expression)
    WHERE policies.schemaname = 'private'
      AND policies.tablename = 'sigs_auth_recovery_grants'
      AND expressions.expression IS NOT NULL
      AND regexp_replace(
        expressions.expression,
        'select[[:space:]]+auth\.(uid|jwt)\(\)',
        '',
        'gi'
      ) ~* 'auth\.(uid|jwt)\(\)'
  ),
  'every auth.uid() and auth.jwt() call is evaluated through a SELECT initPlan'
);

SELECT * FROM finish(true);
ROLLBACK;
