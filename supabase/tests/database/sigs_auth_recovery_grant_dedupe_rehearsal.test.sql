BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;
SELECT plan(4);

-- Duplicate-state rehearsal fixture for the migration's cleanup ordering:
-- an expired claimed row, a claimed row expiring soon, a claimed row expiring later,
-- and an active duplicate. The valid claimed row with latest expiry must survive.
CREATE TEMP TABLE recovery_grant_dedupe_fixture (
  id integer PRIMARY KEY,
  user_id uuid NOT NULL,
  session_id text NOT NULL,
  expires_at timestamptz NOT NULL,
  status text NOT NULL
) ON COMMIT DROP;
INSERT INTO recovery_grant_dedupe_fixture VALUES
  (1, '11111111-1111-1111-1111-111111111111', 'mixed', now() - interval '1 minute', 'claimed'),
  (2, '11111111-1111-1111-1111-111111111111', 'mixed', now() + interval '5 minutes', 'claimed'),
  (3, '11111111-1111-1111-1111-111111111111', 'mixed', now() + interval '30 minutes', 'claimed'),
  (4, '11111111-1111-1111-1111-111111111111', 'mixed', now() + interval '20 minutes', 'active');

DELETE FROM recovery_grant_dedupe_fixture WHERE expires_at <= now();
WITH ranked AS (
  SELECT id,
         row_number() OVER (
           PARTITION BY user_id, session_id
           ORDER BY (status = 'claimed') DESC, expires_at DESC, id
         ) AS position
  FROM recovery_grant_dedupe_fixture
)
DELETE FROM recovery_grant_dedupe_fixture AS grants
USING ranked
WHERE grants.id = ranked.id AND ranked.position > 1;

SELECT is((SELECT count(*)::integer FROM recovery_grant_dedupe_fixture), 1, 'mixed duplicate fixture leaves one usable row');
SELECT is((SELECT id FROM recovery_grant_dedupe_fixture), 3, 'latest-expiring valid claimed grant survives');
SELECT is((SELECT status FROM recovery_grant_dedupe_fixture), 'claimed', 'valid claimed grant takes precedence over active duplicate');
SELECT ok(NOT EXISTS (SELECT 1 FROM recovery_grant_dedupe_fixture WHERE expires_at <= now()), 'expired claimed duplicate is removed before ranking');
SELECT * FROM finish(true);
ROLLBACK;