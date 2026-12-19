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
import { prepareBundle } from "./prepare-bundle.mjs";

const M08 = "20261214120000_m08_referrals_candidate.sql";

async function fixture(
  t,
  { included = ["20261213010000_rbac.sql"], excluded = [M08] } = {},
) {
  const root = await mkdtemp(join(tmpdir(), "sigs-dev-release-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const supabase = join(root, "supabase");
  const sourceDir = join(supabase, "migrations");
  await mkdir(sourceDir, { recursive: true });
  const configPath = join(supabase, "config.jsonc");
  await writeFile(
    configPath,
    '{"project_id":"fixture","db":{"seed":{"enabled":true,"sql_paths":["./seed.sql"]}}}\n',
    "utf8",
  );
  await writeFile(
    join(supabase, "supabase.lock"),
    Buffer.from([0x7b, 0x22, 0x76, 0x22, 0x3a, 0x31, 0x7d, 0x0a]),
  );
  for (const name of [...included, ...excluded]) {
    await writeFile(join(sourceDir, name), `-- ${name}\n`, "utf8");
  }
  const manifestPath = join(root, "manifest.json");
  await writeFile(
    manifestPath,
    `${JSON.stringify({
      schema_version: 1,
      included,
      excluded: excluded.map((filename) => ({
        filename,
        reason: "institutional gate",
      })),
    })}\n`,
    "utf8",
  );
  return {
    root,
    sourceDir,
    configPath,
    manifestPath,
    outputDir: join(root, "bundle"),
  };
}

async function runBundle(options) {
  return prepareBundle({
    sourceDir: options.sourceDir,
    outputDir: options.outputDir,
    manifestPath: options.manifestPath,
    configPath: options.configPath,
  });
}

test("copies only the explicit versioned allowlist and preserves original bytes", async (t) => {
  const options = await fixture(t);
  const source = await readFile(
    join(options.sourceDir, "20261213010000_rbac.sql"),
  );
  const sourceConfig = await readFile(options.configPath);
  const sourceLock = await readFile(
    join(options.root, "supabase", "supabase.lock"),
  );

  const result = await runBundle(options);
  const files = await readdir(
    join(options.outputDir, "supabase", "migrations"),
  );
  const copied = await readFile(
    join(options.outputDir, "supabase", "migrations", files[0]),
  );
  const generated = JSON.parse(
    await readFile(join(options.outputDir, "manifest.json"), "utf8"),
  );
  const copiedConfig = await readFile(
    join(options.outputDir, "supabase", "config.jsonc"),
  );
  const copiedLock = await readFile(
    join(options.outputDir, "supabase", "supabase.lock"),
  );

  assert.deepEqual(files, ["20261213010000_rbac.sql"]);
  assert.deepEqual(copied, source);
  assert.deepEqual(result.excluded, [M08]);
  assert.equal(generated.database_operation_performed, false);
  assert.equal(generated.copied.includes(M08), false);
  assert.deepEqual(copiedConfig, sourceConfig);
  assert.deepEqual(copiedLock, sourceLock);
});

test("writes only an empty comment seed while preserving schema-only preflight", async (t) => {
  const options = await fixture(t);
  const repositorySeed = join(options.sourceDir, "..", "seed.sql");
  await writeFile(
    repositorySeed,
    "insert into public.synthetic_fixture values ('must-not-copy');\n",
    "utf8",
  );

  await runBundle(options);
  const bundledSeed = await readFile(
    join(options.outputDir, "supabase", "seed.sql"),
    "utf8",
  );
  const generatedReadme = await readFile(
    join(options.outputDir, "README.md"),
    "utf8",
  );

  assert.equal(
    bundledSeed,
    "-- Schema-only preflight bundle: intentionally empty; no repository seed data included.\n",
  );
  assert.doesNotMatch(bundledSeed, /must-not-copy|insert\s+into/i);
  assert.match(generatedReadme, /schema-only/i);
});

test("rejects missing allowlisted migration files before creating output", async (t) => {
  const options = await fixture(t, {
    included: ["20261213010000_rbac.sql", "20261213020000_missing.sql"],
  });
  await rm(join(options.sourceDir, "20261213020000_missing.sql"));

  await assert.rejects(
    runBundle(options),
    /Manifest\/source mismatch; missing=20261213020000_missing\.sql/,
  );
  await assert.rejects(readFile(options.outputDir), { code: "ENOENT" });
});

test("rejects a missing Supabase lockfile before creating output", async (t) => {
  const options = await fixture(t);
  await rm(join(options.root, "supabase", "supabase.lock"));

  await assert.rejects(runBundle(options), /Supabase lockfile not found/);
  await assert.rejects(readFile(options.outputDir), { code: "ENOENT" });
});

test("rejects duplicate source migration versions", async (t) => {
  const options = await fixture(t);
  await writeFile(
    join(options.sourceDir, "20261213010000_duplicate.sql"),
    "-- duplicate\n",
    "utf8",
  );

  await assert.rejects(
    runBundle(options),
    /Duplicate source migration version: 20261213010000/,
  );
});

test("rejects a manifest filename whose version does not match the source", async (t) => {
  const options = await fixture(t, { included: ["20261213010100_rbac.sql"] });
  const manifest = JSON.parse(await readFile(options.manifestPath, "utf8"));
  manifest.included[0] = "20261213010200_rbac.sql";
  await writeFile(options.manifestPath, JSON.stringify(manifest), "utf8");

  await assert.rejects(runBundle(options), /Manifest\/source mismatch/);
});

test("rejects new unreviewed SQL instead of copying it", async (t) => {
  const options = await fixture(t);
  const unexpected = "20261213030000_unreviewed.sql";
  await writeFile(
    join(options.sourceDir, unexpected),
    "-- should not be copied\n",
    "utf8",
  );

  await assert.rejects(
    runBundle(options),
    new RegExp(`unlisted=${unexpected}`),
  );
  await assert.rejects(readFile(options.outputDir), { code: "ENOENT" });
});

test("refuses to overwrite an existing output directory", async (t) => {
  const options = await fixture(t);
  await mkdir(options.outputDir);
  await writeFile(join(options.outputDir, "keep.txt"), "preserve\n", "utf8");

  await assert.rejects(runBundle(options), /Output already exists/);
  assert.equal(
    await readFile(join(options.outputDir, "keep.txt"), "utf8"),
    "preserve\n",
  );
});

test("generator does not contain network or database command APIs", async () => {
  const source = await readFile(
    new URL("./prepare-bundle.mjs", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(
    source,
    /\b(fetch|https?\.request|spawn|execFile|execSync)\s*\(/,
  );
  assert.doesNotMatch(source, /db\s+push(?![^\n]*dry-run)/i);
});
