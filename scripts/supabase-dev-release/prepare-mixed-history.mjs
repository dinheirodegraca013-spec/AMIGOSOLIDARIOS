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
const DEFAULT_BASELINE = join(SCRIPT_DIR, "hosted-baseline.json");
const VERSIONED_SQL = /^(\d{14})_[a-z0-9][a-z0-9_-]*\.sql$/i;
const REQUIRED_EXCLUSION = "20261214120000_m08_referrals_candidate.sql";

function isInside(parent, candidate) {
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

function validateNames(names, label) {
  if (!Array.isArray(names) || names.length === 0) {
    throw new Error(`${label} must contain migration filenames.`);
  }
  const seenNames = new Set();
  const seenVersions = new Set();
  for (const name of names) {
    if (
      typeof name !== "string" ||
      name.includes("/") ||
      name.includes("\\") ||
      !VERSIONED_SQL.test(name)
    ) {
      throw new Error(`${label} contains an invalid migration filename.`);
    }
    const version = name.slice(0, 14);
    if (seenNames.has(name) || seenVersions.has(version)) {
      throw new Error(
        `${label} contains duplicate migration names or versions.`,
      );
    }
    seenNames.add(name);
    seenVersions.add(version);
  }
  return seenNames;
}

export async function prepareMixedHistory({
  sourceDir,
  outputDir,
  baselinePath = DEFAULT_BASELINE,
}) {
  const source = resolve(sourceDir);
  const output = resolve(outputDir);
  const baselineFile = resolve(baselinePath);

  if (!sourceDir || !outputDir) {
    throw new Error("Source and output directories are required.");
  }
  if (source === output || isInside(source, output)) {
    throw new Error("Output directory must be outside the source bundle.");
  }
  if (await exists(output)) {
    throw new Error(`Output already exists; refusing to overwrite: ${output}`);
  }

  const sourceManifestPath = join(source, "manifest.json");
  const sourceManifest = JSON.parse(await readFile(sourceManifestPath, "utf8"));
  if (
    sourceManifest?.schema_version !== 1 ||
    sourceManifest?.database_operation_performed !== false ||
    !Array.isArray(sourceManifest?.included) ||
    !Array.isArray(sourceManifest?.excluded) ||
    !Array.isArray(sourceManifest?.copied)
  ) {
    throw new Error("Source must be a verified, schema-only bundle manifest.");
  }

  const sourceNames = validateNames(sourceManifest.included, "Bundle manifest");
  const copiedNames = [...sourceManifest.copied].sort();
  if (
    JSON.stringify(copiedNames) !==
    JSON.stringify([...sourceManifest.included].sort())
  ) {
    throw new Error("Bundle copied files do not match its explicit allowlist.");
  }
  if (
    !sourceManifest.excluded.some(
      (entry) => entry?.filename === REQUIRED_EXCLUSION,
    )
  ) {
    throw new Error(`M08 must remain excluded: ${REQUIRED_EXCLUSION}`);
  }

  const baseline = JSON.parse(await readFile(baselineFile, "utf8"));
  if (
    baseline?.schema_version !== 1 ||
    typeof baseline?.snapshot !== "string" ||
    !baseline.snapshot.trim()
  ) {
    throw new Error("Hosted baseline manifest is invalid.");
  }
  const baselineNames = validateNames(baseline.included, "Hosted baseline");
  const notBundled = [...baselineNames].filter(
    (name) => !sourceNames.has(name),
  );
  if (notBundled.length > 0) {
    throw new Error(
      `Hosted baseline migration is missing from the bundle: ${notBundled.join(",")}`,
    );
  }

  const sourceMigrations = join(source, "supabase", "migrations");
  const sourceEntries = await readdir(sourceMigrations, {
    withFileTypes: true,
  });
  if (
    sourceEntries.some(
      (entry) => !entry.isFile() || !sourceNames.has(entry.name),
    ) ||
    sourceEntries.length !== sourceNames.size
  ) {
    throw new Error(
      "Source bundle migrations differ from the manifest allowlist.",
    );
  }

  const sourceConfig = join(source, "supabase", "config.jsonc");
  const sourceLock = join(source, "supabase", "supabase.lock");
  if (!(await exists(sourceConfig)) || !(await exists(sourceLock))) {
    throw new Error("Source bundle config or lockfile is missing.");
  }

  await mkdir(output, { recursive: false });
  const outputSupabase = join(output, "supabase");
  const outputMigrations = join(outputSupabase, "migrations");
  await mkdir(outputMigrations, { recursive: true });
  await copyFile(sourceConfig, join(outputSupabase, "config.jsonc"));
  await copyFile(sourceLock, join(outputSupabase, "supabase.lock"));
  await writeFile(
    join(outputSupabase, "seed.sql"),
    "-- Local mixed-history fixture only; no seed data.\n",
    "utf8",
  );
  for (const name of baseline.included) {
    await copyFile(join(sourceMigrations, name), join(outputMigrations, name));
  }

  const copiedBaseline = (await readdir(outputMigrations)).sort();
  if (
    JSON.stringify(copiedBaseline) !==
    JSON.stringify([...baseline.included].sort())
  ) {
    throw new Error("Mixed-history fixture differs from the hosted baseline.");
  }

  const fixtureManifest = {
    schema_version: 1,
    purpose: "local-only mixed migration history fixture",
    source_migration_count: sourceNames.size,
    baseline_snapshot: baseline.snapshot,
    included: copiedBaseline,
    excluded: sourceManifest.excluded,
    database_operation_performed: false,
    hosted_database_changed: false,
  };
  await writeFile(
    join(output, "manifest.json"),
    `${JSON.stringify(fixtureManifest, null, 2)}\n`,
    "utf8",
  );

  return {
    output,
    included: copiedBaseline.length,
    sourceMigrations: sourceNames.size,
    files: copiedBaseline,
  };
}

async function main(argv) {
  const options = new Map();
  for (let index = 0; index < argv.length; index += 2) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (!flag?.startsWith("--") || !value || options.has(flag)) {
      throw new Error(
        "Usage: node prepare-mixed-history.mjs --source <bundle> --output <new-dir>",
      );
    }
    options.set(flag, value);
  }
  if (
    options.size !== 2 ||
    !options.has("--source") ||
    !options.has("--output")
  ) {
    throw new Error(
      "Usage: node prepare-mixed-history.mjs --source <bundle> --output <new-dir>",
    );
  }
  const result = await prepareMixedHistory({
    sourceDir: options.get("--source"),
    outputDir: options.get("--output"),
  });
  process.stdout.write(
    `Prepared ${result.included} existing migration versions from ${result.sourceMigrations}; no database operation performed.\n`,
  );
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  main(process.argv.slice(2)).catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
