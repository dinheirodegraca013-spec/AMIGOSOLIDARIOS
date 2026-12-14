#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const textExtensions = new Set([
  ".cjs",
  ".css",
  ".csv",
  ".html",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".sql",
  ".svg",
  ".ts",
  ".tsx",
  ".txt",
  ".yml",
  ".yaml",
]);

function git(args, options = {}) {
  return execFileSync("git", args, {
    encoding: options.encoding ?? "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function parseArgs(args) {
  const parsed = {};
  for (let i = 0; i < args.length; i += 1) {
    const key = args[i];
    if (
      !["--head", "--base", "--remote-ref", "--verify-remote-ref"].includes(
        key,
      ) ||
      !args[i + 1]
    ) {
      throw new Error(
        "Uso: node scripts/ci/verify-git-publication.mjs --head <commit> [--base <commit> --remote-ref <refs/remotes/origin/branch>] [--verify-remote-ref <refs/remotes/origin/branch>]",
      );
    }
    const property = key
      .slice(2)
      .replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    parsed[property] = args[++i];
  }
  if (!parsed.head) throw new Error("Informe --head com o commit candidato.");
  return parsed;
}

function changedPaths(base, head) {
  const args = ["diff-tree", "--no-commit-id", "--name-only", "-r", "-z"];
  if (base) args.push(base, head);
  else args.push("--root", head);
  const output = git(args, { encoding: "buffer" });
  return output.toString("utf8").split("\0").filter(Boolean);
}

async function verifyCommit({ head, base, remoteRef, verifyRemoteRef }) {
  const root = git(["rev-parse", "--show-toplevel"]).trim();
  const commit = git(["rev-parse", "--verify", `${head}^{commit}`]).trim();
  if (base) {
    const baseCommit = git([
      "rev-parse",
      "--verify",
      `${base}^{commit}`,
    ]).trim();
    try {
      git(["merge-base", "--is-ancestor", baseCommit, commit]);
    } catch {
      throw new Error(
        `O commit candidato ${commit} não é fast-forward de ${baseCommit}.`,
      );
    }
  }

  if (remoteRef) {
    const remoteCommit = git([
      "rev-parse",
      "--verify",
      `${remoteRef}^{commit}`,
    ]).trim();
    const expectedBase = base
      ? git(["rev-parse", "--verify", `${base}^{commit}`]).trim()
      : null;
    if (expectedBase && remoteCommit !== expectedBase) {
      throw new Error(
        `O ref remoto mudou: esperado ${expectedBase}, encontrado ${remoteCommit}. Abortando antes da publicação.`,
      );
    }
  }

  if (verifyRemoteRef) {
    const publishedCommit = git([
      "rev-parse",
      "--verify",
      `${verifyRemoteRef}^{commit}`,
    ]).trim();
    if (publishedCommit !== commit) {
      throw new Error(
        `O ref remoto não aponta para o commit candidato: esperado ${commit}, encontrado ${publishedCommit}.`,
      );
    }
  }

  const paths = changedPaths(base, commit);
  const files = [];
  for (const filePath of paths) {
    const treeEntry = `${commit}:${filePath}`;
    let objectId;
    try {
      objectId = git(["rev-parse", "--verify", treeEntry]).trim();
    } catch {
      continue; // Arquivo removido no commit.
    }
    const committed = git(["cat-file", "blob", objectId], {
      encoding: "buffer",
    });
    if (verifyRemoteRef) {
      const remoteObjectId = git([
        "rev-parse",
        "--verify",
        `${verifyRemoteRef}:${filePath}`,
      ]).trim();
      const remoteBytes = git(["cat-file", "blob", remoteObjectId], {
        encoding: "buffer",
      });
      if (remoteObjectId !== objectId || !remoteBytes.equals(committed)) {
        throw new Error(`Blob remoto diverge do commit local: ${filePath}`);
      }
    }
    const localPath = path.resolve(root, filePath);
    const relativePath = path.relative(root, localPath);
    if (
      relativePath === ".." ||
      relativePath.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relativePath)
    ) {
      throw new Error(`Caminho fora do repositório: ${filePath}`);
    }
    const local = await readFile(localPath);
    if (!local.equals(committed))
      throw new Error(`Arquivo local diverge do blob do commit: ${filePath}`);

    // Hash the exact bytes through stdin; execFileSync's input keeps binary data intact.
    const verifiedObjectId = execFileSync("git", ["hash-object", "--stdin"], {
      cwd: root,
      input: committed,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    }).trim();
    if (verifiedObjectId !== objectId)
      throw new Error(`OID Git divergente: ${filePath}`);

    if (textExtensions.has(path.extname(filePath).toLowerCase())) {
      try {
        new TextDecoder("utf-8", { fatal: true }).decode(committed);
      } catch {
        throw new Error(
          `Arquivo textual não está em UTF-8 válido: ${filePath}`,
        );
      }
    }

    files.push({
      path: filePath,
      bytes: committed.length,
      sha256: sha256(committed),
      gitBlob: objectId,
    });
  }

  return {
    head: commit,
    base: base
      ? git(["rev-parse", "--verify", `${base}^{commit}`]).trim()
      : null,
    remoteRef: remoteRef ?? null,
    verifiedRemoteRef: verifyRemoteRef ?? null,
    files,
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const result = await verifyCommit(parseArgs(process.argv.slice(2)));
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } catch (error) {
    process.stderr.write(
      `Falha no preflight de integridade: ${error.message}\n`,
    );
    process.exitCode = 1;
  }
}

export { changedPaths, sha256, verifyCommit };
