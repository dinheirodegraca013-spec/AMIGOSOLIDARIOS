BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;
SELECT plan(2);
SELECT ok(
  has_schema_privilege('authenticated', 'private', 'USAGE'),
  'authenticated retains USAGE for scoped RPCs'
);
SELECT ok(
  NOT has_schema_privilege('authenticated', 'private', 'CREATE'),
  'authenticated cannot create objects in private schema'
);

SELECT * FROM finish();
ROLLBACK;
