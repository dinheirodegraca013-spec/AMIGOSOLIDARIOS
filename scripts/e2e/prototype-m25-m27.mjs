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
  if (!address || typeof address === "string")
    throw new Error("Porta local indisponível");
  await new Promise((resolveClose, reject) =>
    server.close((error) => (error ? reject(error) : resolveClose())),
  );
  return address.port;
}

const port = await reservePort();
const base = `http://127.0.0.1:${port}`;
const server = spawn(
  process.execPath,
  [
    resolve("node_modules/next/dist/bin/next"),
    "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      SIGS_E2E_TURBOPACK_ROOT: resolve(process.cwd(), ".."),
    },
    stdio: "ignore",
    windowsHide: true,
  },
);
let browser;
try {
  let response;
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null)
      throw new Error(`Servidor local terminou: ${server.exitCode}`);
    try {
      response = await fetch(`${base}/prototype/m25`);
      if (response.ok) break;
    } catch {}
    await delay(500);
  }
  assert.equal(response?.status, 200);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const apiRequests = [];
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/"))
      apiRequests.push(request.url());
  });

  await page.goto(`${base}/prototype/m25`, { waitUntil: "networkidle" });
  await page.getByLabel("Período demonstrativo").selectOption("previous");
  await page.getByLabel("Escopo demonstrativo").selectOption("unit-a");
  await page
    .getByText("Vínculos de demonstração", { exact: true })
    .locator("..")
    .getByText("6", { exact: true })
    .waitFor();

  await page.goto(`${base}/prototype/m26`, { waitUntil: "networkidle" });
  await page
    .getByPlaceholder("Título, área ou dependência")
    .fill("sem correspondência sintética");
  await page
    .getByText("Nenhum exemplo corresponde aos filtros.", { exact: true })
    .waitFor();

  await page.goto(`${base}/prototype/m27`, { waitUntil: "networkidle" });
  await page
    .getByPlaceholder("Descrição, classe ou condição")
    .fill("Exemplo visual A");
  await page
    .getByRole("status")
    .getByText("1 de 2 exemplos visíveis", { exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Ver ficha demonstrativa", exact: true })
    .click();
  await page
    .getByText(
      "Ficha visual de exemplo. Nenhuma alteração ou movimentação é registrada.",
      { exact: false },
    )
    .waitFor();

  assert.deepEqual(apiRequests, [], "Os protótipos não podem chamar API");
  assert.deepEqual(pageErrors, [], "As rotas não podem emitir erro de página");
  process.stdout.write(
    "PASS M25 filtro de escopo; M26 estado vazio; M27 busca e detalhe; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
