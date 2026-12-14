import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(
  new URL("./verify-git-publication.mjs", import.meta.url),
);

async function fixture(t, fileBytes) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "sigs-integrity-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q", dir]);
  execFileSync("git", ["-C", dir, "config", "user.name", "SIGS test"]);
  execFileSync("git", [
    "-C",
    dir,
    "config",
    "user.email",
    "sigs-test@example.invalid",
  ]);
  execFileSync("git", ["-C", dir, "config", "core.autocrlf", "false"]);
  await mkdir(path.join(dir, "src"), { recursive: true });
  await writeFile(path.join(dir, "src", "fixtures.txt"), fileBytes);
  execFileSync("git", ["-C", dir, "add", "--", "src/fixtures.txt"]);
  execFileSync("git", ["-C", dir, "commit", "-qm", "synthetic fixture"]);
  return dir;
}

test("preflight preserves exact UTF-8, Unicode, CRLF and long-file bytes", async (t) => {
  const bytes = Buffer.from(
    `${"linha longa ".repeat(8000)}\r\nAmigos Solidários — ação\r\n`,
    "utf8",
  );
  const dir = await fixture(t, bytes);
  const result = spawnSync(process.execPath, [script, "--head", "HEAD"], {
    cwd: dir,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  const manifest = JSON.parse(result.stdout);
  assert.equal(manifest.files.length, 1);
  assert.equal(manifest.files[0].bytes, bytes.length);
  assert.equal(
    manifest.files[0].sha256,
    (await import("node:crypto"))
      .createHash("sha256")
      .update(bytes)
      .digest("hex"),
  );
  assert.deepEqual(
    await readFile(path.join(dir, "src", "fixtures.txt")),
    bytes,
  );
});

test("preflight aborts when working bytes differ from committed bytes", async (t) => {
  const dir = await fixture(t, Buffer.from("conteúdo íntegro\n", "utf8"));
  await writeFile(
    path.join(dir, "src", "fixtures.txt"),
    Buffer.from("conteúdo truncado", "utf8"),
  );
  const result = spawnSync(process.execPath, [script, "--head", "HEAD"], {
    cwd: dir,
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /diverge do blob do commit/);
});

test("preflight rejects invalid UTF-8 in changed text files", async (t) => {
  const dir = await fixture(t, Buffer.from([0x61, 0xaa, 0x62]));
  const result = spawnSync(process.execPath, [script, "--head", "HEAD"], {
    cwd: dir,
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /UTF-8 válido/);
});

test("preflight confirms the fetched remote ref and blob bytes match", async (t) => {
  const dir = await fixture(
    t,
    Buffer.from("arquivo remoto íntegro\r\n", "utf8"),
  );
  const branch = execFileSync("git", ["-C", dir, "branch", "--show-current"], {
    encoding: "utf8",
  }).trim();
  const bare = `${dir}-remote.git`;
  t.after(() => rm(bare, { recursive: true, force: true }));
  execFileSync("git", ["clone", "--bare", "-q", dir, bare]);
  const remoteRef = `refs/remotes/integrity-test/${branch}`;
  execFileSync("git", [
    "-C",
    dir,
    "fetch",
    "-q",
    bare,
    `refs/heads/${branch}:${remoteRef}`,
  ]);
  const result = spawnSync(
    process.execPath,
    [script, "--head", "HEAD", "--verify-remote-ref", remoteRef],
    {
      cwd: dir,
      encoding: "utf8",
    },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).verifiedRemoteRef, remoteRef);
});
