import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { readStableFile, verifyCheckpoint } from "./checkpoint-integrity.mjs";

async function fixture(t, fileBytes) {
  const root = await mkdtemp(path.join(os.tmpdir(), "sigs-checkpoint-"));
  const remote = `${root}-remote.git`;
  t.after(() => rm(root, { recursive: true, force: true }));
  t.after(() => rm(remote, { recursive: true, force: true }));
  const git = (args, cwd = root) =>
    execFileSync("git", args, { cwd, encoding: "utf8", stdio: "pipe" }).trim();

  git(["init", "-q"]);
  git(["config", "user.name", "SIGS test"]);
  git(["config", "user.email", "sigs-test@example.invalid"]);
  git(["config", "core.autocrlf", "false"]);
  await writeFile(path.join(root, "payload.txt"), fileBytes);
  git(["add", "--", "payload.txt"]);
  git(["commit", "-qm", "base"]);
  const base = git(["rev-parse", "HEAD"]);
  git(["clone", "--bare", "-q", root, remote], root);
  git(["remote", "add", "origin", remote]);
  await writeFile(path.join(root, "payload.txt"), Buffer.from("candidate\n"));
  git(["add", "--", "payload.txt"]);
  git(["commit", "-qm", "candidate"]);
  const head = git(["rev-parse", "HEAD"]);
  const branch = git(["branch", "--show-current"]);
  return { root, remote, base, head, branch, git };
}

test("preflight accepts exact Unicode and CRLF bytes and verifies remote after publish", async (t) => {
  const bytes = Buffer.from(
    "Amigos Solidários — ação\r\nlinha final\r\n",
    "utf8",
  );
  const { root, base, head, branch } = await fixture(t, Buffer.from("base\n"));
  await writeFile(path.join(root, "payload.txt"), bytes);
  execFileSync("git", ["-C", root, "add", "--", "payload.txt"]);
  execFileSync("git", [
    "-C",
    root,
    "commit",
    "--amend",
    "-qm",
    "candidate bytes",
  ]);
  const candidateHead = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const baseSha = execFileSync(
    "git",
    ["-C", root, "rev-parse", `${candidateHead}^`],
    { encoding: "utf8" },
  ).trim();

  const before = await verifyCheckpoint(
    { phase: "before", branch, head: candidateHead, base: baseSha },
    root,
  );
  assert.equal(before.status, "verified");
  assert.equal(before.checkedFiles, 1);
  assert.deepEqual(await readFile(path.join(root, "payload.txt")), bytes);

  execFileSync("git", ["-C", root, "push", "-q", "origin", branch]);

  const after = await verifyCheckpoint(
    { phase: "after", branch, head: candidateHead },
    root,
  );
  assert.equal(after.status, "verified");
  assert.equal(after.head, candidateHead);
  assert.notEqual(head, candidateHead);
  assert.notEqual(base, candidateHead);
});

test("preflight aborts when the remote branch advanced beyond expected base", async (t) => {
  const { root, remote, base, head, branch, git } = await fixture(
    t,
    Buffer.from("base\n"),
  );
  const remoteWorktree = `${root}-other-writer`;
  t.after(() => rm(remoteWorktree, { recursive: true, force: true }));
  git(["clone", "-q", remote, remoteWorktree], root);
  const other = (args) =>
    execFileSync("git", args, {
      cwd: remoteWorktree,
      encoding: "utf8",
      stdio: "pipe",
    }).trim();
  other(["config", "user.name", "Other writer"]);
  other(["config", "user.email", "other@example.invalid"]);
  await writeFile(
    path.join(remoteWorktree, "payload.txt"),
    Buffer.from("remote update\n"),
  );
  other(["add", "--", "payload.txt"]);
  other(["commit", "-qm", "remote advanced"]);
  other(["push", "-q", "origin", branch]);

  await assert.rejects(
    verifyCheckpoint({ phase: "before", branch, head, base }, root),
    /Branch remota avançou/,
  );
});

test("preflight aborts when the local file is truncated after commit", async (t) => {
  const { root, base, head, branch } = await fixture(t, Buffer.from("base\n"));
  await writeFile(path.join(root, "payload.txt"), Buffer.from("truncated"));
  await assert.rejects(
    verifyCheckpoint({ phase: "before", branch, head, base }, root),
    /comparação de bytes local\/remoto falhou/,
  );
});

test("stable read rejects a file that changes during hashing", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "sigs-stable-read-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const file = path.join(root, "payload.txt");
  await writeFile(file, Buffer.from("before\n"));
  let reads = 0;
  const io = {
    stat: async (target, options) =>
      (await import("node:fs/promises")).stat(target, options),
    readFile: async (target) => {
      reads += 1;
      const bytes = await readFile(target);
      if (reads === 1) await writeFile(target, Buffer.from("after\n"));
      return bytes;
    },
  };
  await assert.rejects(readStableFile(file, io), /mudou durante a verificação/);
});
