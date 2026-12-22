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
    throw new Error("Porta local indisponível");
  }
  await new Promise((resolveClose, reject) => {
    server.close((error) => (error ? reject(error) : resolveClose()));
  });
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
    if (server.exitCode !== null) {
      throw new Error(`Servidor local terminou: ${server.exitCode}`);
    }
    try {
      response = await fetch(`${base}/prototype/m03`);
      if (response.ok) break;
    } catch {
      // O servidor ainda está compilando.
    }
    await delay(500);
  }
  assert.equal(response?.status, 200);

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const apiRequests = [];
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto(`${base}/prototype/m03`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Novo rascunho fictício" }).click();
  await page.getByLabel("Referência fictícia").fill("FICTÍCIO-004");
  await page.getByRole("button", { name: "Criar rascunho nesta tela" }).click();
  await page
    .getByText("Ficha FICTÍCIO-004 criada somente nesta tela.")
    .waitFor();
  await page
    .getByRole("button", { name: "Selecionar cadastro FICTÍCIO-004" })
    .waitFor();

  await page.goto(`${base}/prototype/m05`, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Pessoa demonstrativa A DEMO-A" })
    .click();
  await page.getByRole("button", { name: /F01.*Falar com Santiago/ }).click();
  await page
    .getByRole("button", { name: "Gerar protocolo demonstrativo" })
    .click();
  await page
    .getByText("Protocolo DEMO-0001 criado apenas nesta sessão.", {
      exact: false,
    })
    .waitFor();
  await page.getByText("DEMO-0001", { exact: true }).waitFor();

  assert.deepEqual(apiRequests, [], "Os protótipos não podem chamar API");
  assert.deepEqual(pageErrors, [], "As rotas não podem emitir erro de página");
  process.stdout.write(
    "PASS M03 cria rascunho sintético; M05 cria protocolo local; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}

