import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";

async function reservePort() {
  const server = createServer();
  await new Promise((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolveListen);
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Não foi possível reservar uma porta local para o teste.");
  }
  await new Promise((resolveClose, reject) => {
    server.close((error) => (error ? reject(error) : resolveClose()));
  });
  return address.port;
}

const port = await reservePort();
const url = `http://127.0.0.1:${port}/prototype/m24`;
const nextCli = resolve("node_modules/next/dist/bin/next");
const server = spawn(
  process.execPath,
  [nextCli, "dev", "--hostname", "127.0.0.1", "--port", String(port)],
  { cwd: process.cwd(), stdio: "ignore", windowsHide: true },
);
let browser;

try {
  const deadline = Date.now() + 90_000;
  let response;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(
        `Servidor local terminou antes do teste (código ${server.exitCode}).`,
      );
    }
    try {
      response = await fetch(url);
      if (response.ok) break;
    } catch {
      // O servidor ainda está compilando; a próxima tentativa é local e limitada.
    }
    await delay(500);
  }
  assert.equal(
    response?.status,
    200,
    "A rota M24 deve responder localmente sem sessão",
  );

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const apiRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) {
      apiRequests.push(request.url());
    }
  });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  assert.equal(
    await page.title(),
    "M24 · Eventos e ações sociais | SIGS Amigos Solidários",
  );

  const listButton = page.getByRole("button", { name: "Lista" });
  await listButton.focus();
  await page.keyboard.press("Enter");
  assert.equal(await listButton.getAttribute("aria-pressed"), "true");

  const calendarButton = page.getByRole("button", { name: "Calendário" });
  await calendarButton.focus();
  await page.keyboard.press("Space");
  assert.equal(await calendarButton.getAttribute("aria-pressed"), "true");
  assert.deepEqual(apiRequests, [], "O teste não deve chamar APIs");

  console.log(
    "PASS: M24 ativa Lista com Enter e Calendário com Espaço; nenhuma API chamada.",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}

