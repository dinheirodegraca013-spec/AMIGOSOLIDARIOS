#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const verifier = fileURLToPath(
  new URL("./verify-git-publication.mjs", import.meta.url),
);

function git(args, cwd = process.cwd()) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

function parseArgs(args) {
  const parsed = {};
  for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    if (
      !["--phase", "--remote", "--branch", "--head", "--base"].includes(key) ||
      !args[index + 1]
    ) {
      throw new Error(
        "Uso: node scripts/ci/checkpoint-integrity.mjs --phase before|after --branch <branch> --head <commit> [--remote origin --base <expected-base>]",
      );
    }
    parsed[key.slice(2)] = args[++index];
  }
  parsed.remote ??= "origin";
  if (!["before", "after"].includes(parsed.phase)) {
    throw new Error("--phase deve ser before ou after.");
  }
  if (!parsed.branch || !parsed.head) {
    throw new Error("Informe --branch e --head.");
  }
  if (!/^[0-9a-f]{40,64}$/i.test(parsed.head)) {
    throw new Error("--head precisa ser um SHA Git completo.");
  }
  if (!/^[A-Za-z0-9._-]+$/.test(parsed.remote)) {
    throw new Error("--remote precisa ser um nome de remote Git válido.");
  }
  if (parsed.phase === "before" && !parsed.base) {
    throw new Error("--base é obrigatório antes da publicação.");
  }
  if (parsed.base && !/^[0-9a-f]{40,64}$/i.test(parsed.base)) {
    throw new Error("--base precisa ser um SHA Git completo.");
  }
  return parsed;
}

async function readStableFile(filePath, io = { readFile, stat }) {
  const before = await io.stat(filePath, { bigint: true });
  const first = await io.readFile(filePath);
  const after = await io.stat(filePath, { bigint: true });
  if (
    before.dev !== after.dev ||
    before.ino !== after.ino ||
    before.size !== after.size ||
    before.mtimeNs !== after.mtimeNs ||
    before.ctimeNs !== after.ctimeNs
  ) {
    throw new Error("Arquivo mudou durante a verificação de integridade.");
  }
  const second = await io.readFile(filePath);
  if (!first.equals(second)) {
    throw new Error("Arquivo mudou durante a verificação de integridade.");
  }
  return first;
}

function runVerifier(args, cwd) {
  try {
    const output = execFileSync(process.execPath, [verifier, ...args], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return JSON.parse(output);
  } catch {
    throw new Error(
      "A comparação de bytes local/remoto falhou; nenhuma ref foi alterada.",
    );
  }
}

async function verifyCheckpoint(options, cwd = process.cwd()) {
  const { phase, branch, head, base } = options;
  const remote = options.remote ?? "origin";
  if (!/^[0-9a-f]{40,64}$/i.test(head ?? "")) {
    throw new Error("--head precisa ser um SHA Git completo.");
  }
  if (!/^[A-Za-z0-9._-]+$/.test(remote)) {
    throw new Error("--remote precisa ser um nome de remote Git válido.");
  }
  try {
    git(["check-ref-format", `refs/heads/${branch}`], cwd);
  } catch {
    throw new Error("Nome da branch Git inválido.");
  }
  try {
    git(["remote", "get-url", remote], cwd);
  } catch {
    throw new Error("Remote Git não configurado.");
  }

  const trackingRef = `refs/remotes/${remote}/${branch}`;
  const refspec = `+refs/heads/${branch}:${trackingRef}`;
  try {
    git(["fetch", "--no-tags", "--quiet", remote, refspec], cwd);
  } catch {
    throw new Error("Não foi possível atualizar o ref remoto para verificar.");
  }

  let result;
  if (phase === "before") {
    const remoteSha = git(
      ["rev-parse", "--verify", `${trackingRef}^{commit}`],
      cwd,
    );
    const baseSha = git(["rev-parse", "--verify", `${base}^{commit}`], cwd);
    if (remoteSha !== baseSha) {
      throw new Error(
        `Branch remota avançou; esperado base ${baseSha}, atual ${remoteSha}. Abortando sem publicar.`,
      );
    }
    result = runVerifier(
      ["--head", head, "--base", baseSha, "--remote-ref", trackingRef],
      cwd,
    );
  } else {
    result = runVerifier(
      ["--head", head, "--verify-remote-ref", trackingRef],
      cwd,
    );
  }

  const root = git(["rev-parse", "--show-toplevel"], cwd);
  for (const file of result.files) {
    const localPath = path.resolve(root, file.path);
    const relativePath = path.relative(root, localPath);
    if (
      relativePath === ".." ||
      relativePath.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relativePath)
    ) {
      throw new Error("Caminho de arquivo fora do repositório.");
    }
    const bytes = await readStableFile(localPath);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    let objectId;
    try {
      objectId = execFileSync("git", ["hash-object", "--stdin"], {
        cwd: root,
        input: bytes,
        encoding: "utf8",
        stdio: ["pipe", "pipe", "pipe"],
      }).trim();
    } catch {
      throw new Error("Não foi possível calcular o OID Git local.");
    }
    if (
      bytes.length !== file.bytes ||
      sha256 !== file.sha256 ||
      objectId !== file.gitBlob
    ) {
      throw new Error(`Conteúdo local diverge do checkpoint: ${file.path}`);
    }
  }

  return {
    phase,
    branch,
    head: result.head,
    remoteRef: trackingRef,
    checkedFiles: result.files.length,
    status: "verified",
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const result = await verifyCheckpoint(parseArgs(process.argv.slice(2)));
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } catch (error) {
    process.stderr.write(
      `Falha no preflight de checkpoint: ${error.message}\n`,
    );
    process.exitCode = 1;
  }
}

export { parseArgs, readStableFile, verifyCheckpoint };
