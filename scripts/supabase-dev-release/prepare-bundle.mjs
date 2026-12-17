import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  writeFile,
} from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = resolve(SCRIPT_DIR, "..", "..");
const DEFAULT_MANIFEST = join(SCRIPT_DIR, "manifest.json");
const VERSIONED_SQL = /^(\d{14})_[a-z0-9][a-z0-9_-]*\.sql$/i;
const REQUIRED_EXCLUSION = "20261214120000_m08_referrals_candidate.sql";

function inside(parent, candidate) {
  const pathFromParent = relative(parent, candidate);
  return (
    pathFromParent === "" ||
    (!pathFromParent.startsWith(`..${sep}`) && pathFromParent !== "..")
  );
}

async function exists(path) {
  try {
    await readFile(path);
    return true;
  } catch (error) {
    if (error.code === "EISDIR") return true;
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

function validateManifest(manifest) {
  if (manifest?.schema_version !== 1)
    throw new Error("Manifest schema_version must be 1.");
  if (!Array.isArray(manifest.included) || !Array.isArray(manifest.excluded)) {
    throw new Error("Manifest must define included and excluded arrays.");
  }

  const excludedNames = manifest.excluded.map((entry) => {
    if (
      !entry ||
      typeof entry.filename !== "string" ||
      typeof entry.reason !== "string" ||
      !entry.reason
    ) {
      throw new Error(
        "Each excluded migration requires a filename and reason.",
      );
    }
    return entry.filename;
  });
  const names = [...manifest.included, ...excludedNames];
  const seenNames = new Set();
  const seenVersions = new Set();
  for (const name of names) {
    if (typeof name !== "string" || name.includes("/") || name.includes("\\")) {
      throw new Error(
        `Invalid migration filename in manifest: ${String(name)}`,
      );
    }
    const match = VERSIONED_SQL.exec(name);
    if (!match)
      throw new Error(
        `Migration filename must preserve its 14-digit version: ${name}`,
      );
    if (seenNames.has(name))
      throw new Error(`Duplicate migration filename in manifest: ${name}`);
    if (seenVersions.has(match[1]))
      throw new Error(`Duplicate migration version in manifest: ${match[1]}`);
    seenNames.add(name);
    seenVersions.add(match[1]);
  }
  if (!excludedNames.includes(REQUIRED_EXCLUSION)) {
    throw new Error(`M08 must remain excluded: ${REQUIRED_EXCLUSION}`);
  }
  return seenNames;
}

export async function prepareBundle({
  sourceDir,
  outputDir,
  manifestPath,
  configPath,
}) {
  const source = resolve(sourceDir);
  const output = resolve(outputDir);
  const manifestFile = resolve(manifestPath);
  const configFile = resolve(configPath);
  const lockFile = join(dirname(configFile), "supabase.lock");

  if (output === source || inside(source, output)) {
    throw new Error(
      "Output directory must be outside the migration source directory.",
    );
  }
  if (await exists(output))
    throw new Error(`Output already exists; refusing to overwrite: ${output}`);

  const manifest = JSON.parse(await readFile(manifestFile, "utf8"));
  const manifestNames = validateManifest(manifest);
  const entries = await readdir(source, { withFileTypes: true });
  const unexpected = entries.filter(
    (entry) => !entry.isFile() || !entry.name.toLowerCase().endsWith(".sql"),
  );
  if (unexpected.length) {
    throw new Error(
      `Migration source contains unsupported entries: ${unexpected.map((entry) => entry.name).join(", ")}`,
    );
  }
  const sqlFiles = entries;
  const sourceVersions = new Set();
  for (const entry of sqlFiles) {
    const match = VERSIONED_SQL.exec(entry.name);
    if (!match) throw new Error(`Invalid migration filename: ${entry.name}`);
    if (sourceVersions.has(match[1]))
      throw new Error(`Duplicate source migration version: ${match[1]}`);
    sourceVersions.add(match[1]);
  }
  const sourceNames = new Set(sqlFiles.map((entry) => entry.name));
  const missing = [...manifestNames].filter((name) => !sourceNames.has(name));
  const unlisted = [...sourceNames].filter((name) => !manifestNames.has(name));
  if (missing.length || unlisted.length) {
    throw new Error(
      `Manifest/source mismatch; missing=${missing.join(",") || "none"}; unlisted=${unlisted.join(",") || "none"}`,
    );
  }

  if (!(await exists(configFile)))
    throw new Error(`Supabase config not found: ${configFile}`);
  if (!(await exists(lockFile)))
    throw new Error(`Supabase lockfile not found: ${lockFile}`);

  await mkdir(output, { recursive: false });
  const supabaseDir = join(output, "supabase");
  const destinationMigrations = join(supabaseDir, "migrations");
  await mkdir(destinationMigrations, { recursive: true });
  await copyFile(configFile, join(supabaseDir, "config.jsonc"));
  await copyFile(lockFile, join(supabaseDir, "supabase.lock"));
  await writeFile(
    join(supabaseDir, "seed.sql"),
    "-- Schema-only preflight bundle: intentionally empty; no repository seed data included.\n",
    "utf8",
  );
  for (const name of manifest.included)
    await copyFile(join(source, name), join(destinationMigrations, name));

  const bundledSql = (await readdir(destinationMigrations)).sort();
  const expectedSql = [...manifest.included].sort();
  if (JSON.stringify(bundledSql) !== JSON.stringify(expectedSql)) {
    throw new Error(
      "Bundle verification failed: copied SQL differs from the explicit allowlist.",
    );
  }
  const generatedManifest = {
    ...manifest,
    output: "supabase/migrations",
    copied: bundledSql,
    database_operation_performed: false,
  };
  await writeFile(
    join(output, "manifest.json"),
    `${JSON.stringify(generatedManifest, null, 2)}\n`,
    "utf8",
  );
  await writeFile(
    join(output, "README.md"),
    [
      "# SIGS DEV migration preflight bundle",
      "",
      "Only the reviewed, version-preserving allowlist in `manifest.json` is included. M08 is institutionally gated and excluded.",
      "",
      "The configured seed path is replaced with an empty comment-only `supabase/seed.sql`, so no repository seed data is included. This remains schema-only.",
      "",
      "The generator does not connect to a database or run a Supabase command.",
      "",
      "After confirming the DEV target and receiving approval for hosted migrations, preview the plan:",
      "",
      "```powershell",
      "supabase --workdir <bundle-root> link --project-ref <approved-dev-project-ref>",
      "supabase --workdir <bundle-root> migration list --linked",
      "supabase --workdir <bundle-root> db push --dry-run --include-all --linked",
      "```",
      "",
      "Keep `--dry-run` and review the migration list and plan before any separately authorized apply.",
      "",
    ].join("\n"),
    "utf8",
  );

  return {
    output,
    included: bundledSql.length,
    excluded: manifest.excluded.map((entry) => entry.filename),
  };
}

function parseArgs(args) {
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    const value = args[index + 1];
    if (
      !["--source", "--output", "--manifest", "--config"].includes(key) ||
      !value
    ) {
      throw new Error(
        "Usage: node prepare-bundle.mjs --output <new-directory> [--source <migrations-dir>] [--manifest <file>] [--config <config.jsonc>]",
      );
    }
    options[key.slice(2)] = value;
    index += 1;
  }
  if (!options.output) throw new Error("--output is required.");
  const sourceDir = resolve(
    options.source ?? join(REPOSITORY_ROOT, "supabase", "migrations"),
  );
  return {
    sourceDir,
    outputDir: resolve(options.output),
    manifestPath: resolve(options.manifest ?? DEFAULT_MANIFEST),
    configPath: resolve(
      options.config ?? join(dirname(sourceDir), "config.jsonc"),
    ),
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  try {
    const result = await prepareBundle(parseArgs(process.argv.slice(2)));
    process.stdout.write(
      `Prepared ${result.included} versioned migrations; excluded ${result.excluded.join(", ")}.\n`,
    );
    process.stdout.write(
      `No database connection or migration was made. Bundle: ${result.output}\n`,
    );
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
