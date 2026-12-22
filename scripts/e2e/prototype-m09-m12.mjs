import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";
import {
  reservePrototypePort,
  startPrototypeE2EServer,
} from "./prototype-server.mjs";

const port = await reservePrototypePort();
const base = `http://127.0.0.1:${port}`;
const server = startPrototypeE2EServer(port);
let browser;

try {
  let response;
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`Servidor local terminou: ${server.exitCode}`);
    }
    try {
      response = await fetch(`${base}/prototype/m09`);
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

  await page.goto(`${base}/prototype/m09`, { waitUntil: "networkidle" });
  await page.getByLabel("Serviço fictício").selectOption({ index: 1 });
  await page.getByLabel("Situação candidata").selectOption({ index: 1 });
  await page
    .getByLabel("Resultado administrativo candidato")
    .selectOption({ index: 1 });
  await page
    .getByRole("button", { name: "Adicionar atendimento fictício" })
    .click();
  await page
    .getByText("Atendimento fictício adicionado somente nesta tela.", {
      exact: false,
    })
    .waitFor();

  await page.goto(`${base}/prototype/m12`, { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: "Medicina", exact: true }).click();
  await page
    .getByText("Espaço clínico indisponível", { exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Verificar estado demonstrativo" })
    .click();
  await page
    .getByText("nenhum atendimento ou dado clínico foi acessado.", {
      exact: false,
    })
    .waitFor();

  assert.deepEqual(apiRequests, [], "Os protótipos não podem chamar API");
  assert.deepEqual(pageErrors, [], "As rotas não podem emitir erro de página");
  process.stdout.write(
    "PASS M09 registra atendimento local; M12 mantém gate clínico; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
