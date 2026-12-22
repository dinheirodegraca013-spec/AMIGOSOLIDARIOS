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
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null)
      throw new Error(`Servidor local terminou: ${server.exitCode}`);
    try {
      response = await fetch(`${base}/prototype/m16`);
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

  await page.goto(`${base}/prototype/m16`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Ocorrências" }).click();
  await page.getByRole("heading", { name: /ocorrências/i }).waitFor();

  await page.goto(`${base}/prototype/m17`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Escala e jornada" }).click();
  await page
    .getByPlaceholder("Pesquisar exemplos")
    .fill("sem correspondência sintética");
  await page.getByText(/nenhum exemplo corresponde/i).waitFor();

  await page.goto(`${base}/prototype/m18`, { waitUntil: "networkidle" });
  await page
    .getByLabel("Identificador sintético obrigatório")
    .fill("VEICULO-DEMO-18");
  await page.getByRole("button", { name: "Adicionar exemplo local" }).click();
  await page
    .getByText(/VEICULO-DEMO-18/)
    .first()
    .waitFor();

  assert.deepEqual(
    apiRequests,
    [],
    "As interações de protótipo não devem chamar API",
  );
  assert.deepEqual(pageErrors, [], "As rotas não devem emitir erros de página");
  process.stdout.write(
    "PASS M16 seção; M17 busca; M18 rascunho local; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
