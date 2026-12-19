import assert from "node:assert/strict";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { prepareMixedHistory } from "./prepare-mixed-history.mjs";

const BASELINE = [
  "20261127014040_revoke_public_execute_rls_auto_enable.sql",
  "20261209002056_sigs_recovery_grants.sql",
  "20261209071345_sigs_auth_recovery_grant_limits.sql",
  "20261209084738_optimize_sigs_auth_recovery_rls_initplan.sql",
  "20261211211621_harden_public_default_privileges.sql",
];
const M08 = "20261214120000_m08_referrals_candidate.sql";
const EXTRA = "20261213010000_sigs_rbac_foundation.sql";

async function fixture(t, { baseline = BASELINE, extra = [EXTRA] } = {}) {
  const root = await mkdtemp(join(tmpdir(), "sigs-mixed-history-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const sourceDir = join(root, "bundle");
  const migrations = join(sourceDir, "supabase", "migrations");
  await mkdir(migrations, { recursive: true });
  const names = [...baseline, ...extra];
  for (const name of names) {
    await writeFile(join(migrations, name), Buffer.from(`-- ${name}\r\n`));
  }
  const excluded = [{ filename: M08, reason: "institutional gate" }];
  const sourceManifest = {
    schema_version: 1,
    included: names,
    excluded,
    copied: [...names].sort(),
    database_operation_performed: false,
  };
  await writeFile(
    join(sourceDir, "manifest.json"),
    JSON.stringify(sourceManifest),
    "utf8",
  );
  const config = Buffer.from('{"project_id":"test"}\r\n');
  const lock = Buffer.from([0x7b, 0x22, 0x76, 0x22, 0x3a, 0x31, 0x7d, 0x0a]);
  await writeFile(join(sourceDir, "supabase", "config.jsonc"), config);
  await writeFile(join(sourceDir, "supabase", "supabase.lock"), lock);
  await writeFile(
    join(sourceDir, "supabase", "seed.sql"),
    "SENSITIVE SENTINEL",
    "utf8",
  );

  const baselinePath = join(root, "baseline.json");
  await writeFile(
    baselinePath,
    JSON.stringify({
      schema_version: 1,
      snapshot: "read-only fixture snapshot",
      included: baseline,
    }),
    "utf8",
  );
  return {
    root,
    sourceDir,
    baselinePath,
    baseline,
    names,
    config,
    lock,
    outputDir: join(root, "mixed-history"),
  };
}

test("copies exactly the hosted baseline versions and preserved CLI config bytes", async (t) => {
  const options = await fixture(t);
  const result = await prepareMixedHistory(options);
  const outputMigrations = join(result.output, "supabase", "migrations");

  assert.equal(result.included, BASELINE.length);
  assert.equal(result.sourceMigrations, BASELINE.length + 1);
  assert.deepEqual(
    (await readdir(outputMigrations)).sort(),
    [...BASELINE].sort(),
  );
  assert.deepEqual(
    await readFile(join(result.output, "supabase", "config.jsonc")),
    options.config,
  );
  assert.deepEqual(
    await readFile(join(result.output, "supabase", "supabase.lock")),
    options.lock,
  );
  assert.equal(
    await readFile(join(outputMigrations, BASELINE[0]), "utf8"),
    await readFile(
      join(options.sourceDir, "supabase", "migrations", BASELINE[0]),
      "utf8",
    ),
  );
  assert.match(
    await readFile(join(result.output, "supabase", "seed.sql"), "utf8"),
    /no seed data/i,
  );
  assert.doesNotMatch(
    await readFile(join(result.output, "supabase", "seed.sql"), "utf8"),
    /SENSITIVE SENTINEL/,
  );
  const manifest = JSON.parse(
    await readFile(join(result.output, "manifest.json"), "utf8"),
  );
  assert.equal(manifest.database_operation_performed, false);
  assert.equal(manifest.hosted_database_changed, false);
  assert.equal(manifest.included.length, BASELINE.length);
  assert.ok(manifest.excluded.some((entry) => entry.filename === M08));
});

test("rejects output nested under the source bundle and preserves existing output", async (t) => {
  const options = await fixture(t);
  await assert.rejects(
    prepareMixedHistory({
      ...options,
      outputDir: join(options.sourceDir, "nested"),
    }),
    /outside the source bundle/,
  );

  await mkdir(options.outputDir);
  await writeFile(join(options.outputDir, "keep.txt"), "keep", "utf8");
  await assert.rejects(prepareMixedHistory(options), /refusing to overwrite/);
  assert.equal(
    await readFile(join(options.outputDir, "keep.txt"), "utf8"),
    "keep",
  );
});

test("fails closed when a baseline version is absent from the explicit bundle", async (t) => {
  const options = await fixture(t);
  await writeFile(
    options.baselinePath,
    JSON.stringify({
      schema_version: 1,
      snapshot: "fixture",
      included: [BASELINE[0], "20261209999999_missing.sql"],
    }),
    "utf8",
  );
  await assert.rejects(prepareMixedHistory(options), /missing from the bundle/);
  await assert.rejects(readFile(options.outputDir), { code: "ENOENT" });
});

test("rejects path traversal and duplicate versions in baseline metadata", async (t) => {
  const options = await fixture(t);
  await writeFile(
    options.baselinePath,
    JSON.stringify({
      schema_version: 1,
      snapshot: "fixture",
      included: ["../../outside.sql"],
    }),
    "utf8",
  );
  await assert.rejects(
    prepareMixedHistory(options),
    /invalid migration filename/,
  );

  await writeFile(
    options.baselinePath,
    JSON.stringify({
      schema_version: 1,
      snapshot: "fixture",
      included: [BASELINE[0], BASELINE[0]],
    }),
    "utf8",
  );
  await assert.rejects(prepareMixedHistory(options), /duplicate migration/);
});

test("the fixture generator has no database or network execution path", async () => {
  const source = await readFile(
    new URL("./prepare-mixed-history.mjs", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(
    source,
    /\b(fetch|https?\.request|spawn|execFile|execSync)\s*\(/,
  );
  assert.doesNotMatch(source, /\b(db\s+push|migration\s+repair)\b/i);
});
