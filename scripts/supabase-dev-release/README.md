# SIGS DEV migration preflight bundle

`manifest.json` is the reviewed, exact-version candidate allowlist for the M01–M07 schema preflight. It lists every current migration filename and explicitly excludes `20261214120000_m08_referrals_candidate.sql` because M08 remains institutionally gated. New, missing, malformed, or duplicate migration versions make preparation fail closed.

## Prepare an isolated bundle

From the repository root, select a new output directory outside the source tree:

```powershell
node scripts/supabase-dev-release/prepare-bundle.mjs --output C:\temp\sigs-dev-preflight
```

The script copies the allowlisted migrations with their original 14-digit versions and copies `supabase/config.jsonc` plus `supabase/supabase.lock` byte for byte for frozen CLI use. Because the config points to `seed.sql`, the bundle writes a new comment-only seed file; it never copies the repository seed or its data. The bundle remains schema-only. It refuses to overwrite an existing destination and makes no database connection or Supabase CLI call.

## Preview after separate authorization

Only after confirming the DEV target and receiving the required approval for hosted migrations, link the isolated bundle and inspect its migration history and plan:

```powershell
supabase --workdir C:\temp\sigs-dev-preflight link --project-ref <approved-dev-project-ref>
supabase --workdir C:\temp\sigs-dev-preflight migration list --linked
supabase --workdir C:\temp\sigs-dev-preflight db push --dry-run --include-all --linked
```

The generated instructions intentionally use `--dry-run`. Do not remove it or add seed/role flags during preflight. Inspect the full proposed migration list and resolve any history or schema drift before considering a separately authorized apply.
