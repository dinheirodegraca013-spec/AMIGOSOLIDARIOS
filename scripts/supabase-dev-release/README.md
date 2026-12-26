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
$env:SIGS_APPROVED_DEV_PROJECT_REF = "<approved-dev-project-ref>"
node scripts/supabase-dev-release/verify-dev-target.mjs --project-ref $env:SIGS_APPROVED_DEV_PROJECT_REF
if ($LASTEXITCODE -ne 0) { throw "DEV target verification failed; do not link or apply migrations." }
supabase --workdir C:\temp\sigs-dev-preflight link --project-ref $env:SIGS_APPROVED_DEV_PROJECT_REF
supabase --workdir C:\temp\sigs-dev-preflight migration list --linked
supabase --workdir C:\temp\sigs-dev-preflight db push --dry-run --include-all --linked
```

Set the environment variable only after written approval and read-only confirmation that the project is the authorized DEV target. The verifier rejects the known Production project and any ref that differs from the approved variable; it does not itself grant authorization or classify unknown project refs. The generated instructions intentionally use `--dry-run`. Do not remove it or add seed/role flags during preflight. Inspect the full proposed migration list and resolve any history or schema drift before considering a separately authorized apply.
