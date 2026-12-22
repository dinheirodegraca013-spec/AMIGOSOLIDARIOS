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
      response = await fetch(`${base}/prototype/m21`);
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

  await page.goto(`${base}/prototype/m21`, { waitUntil: "networkidle" });
  await page
    .getByPlaceholder("Nome, código de demonstração, local ou lote")
    .fill("item inexistente");
  await page
    .getByText("Nenhum item fictício corresponde aos filtros.", {
      exact: true,
    })
    .waitFor();
  await page
    .getByPlaceholder("Nome, código de demonstração, local ou lote")
    .fill("Sabonete líquido");
  const stockRow = page
    .getByRole("row")
    .filter({ hasText: "Sabonete líquido — exemplo fictício" });
  assert.equal(await stockRow.count(), 1);
  await stockRow.getByRole("button", { name: "Ver prévia" }).click();
  const movementHeading = page.getByRole("heading", {
    name: "Montar prévia, sem confirmar",
  });
  await movementHeading.waitFor();
  assert.equal(
    await movementHeading.evaluate(
      (heading) => document.activeElement === heading,
    ),
    true,
  );
  assert.equal(
    await page.getByLabel("Item fictício").inputValue(),
    "DEMO-EST-001",
  );
  await page
    .getByText(
      "A seleção não altera estoque, reserva, lote, validade ou histórico.",
      {
        exact: false,
      },
    )
    .waitFor();

  await page.goto(`${base}/prototype/m22`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Propostas", exact: true }).click();
  await page.getByLabel("Filtrar exemplos locais").fill("sem correspondência");
  await page
    .getByText("Nenhum exemplo corresponde ao filtro.", { exact: false })
    .waitFor();
  await page
    .getByRole("button", { name: "Limpar filtro", exact: true })
    .click();
  const proposalRow = page
    .getByRole("row")
    .filter({ hasText: "Organização demonstrativa A" });
  assert.equal(await proposalRow.count(), 1);
  await proposalRow.getByRole("button", { name: "Ver detalhe" }).click();
  await page
    .getByText("Proposta fictícia; não recebida", { exact: true })
    .waitFor();
  await page
    .getByText("A seleção existe apenas no estado desta página.", {
      exact: false,
    })
    .waitFor();

  await page.goto(`${base}/prototype/m23`, { waitUntil: "networkidle" });
  const proposalTitle = "Preparação profissional — exemplo fictício";
  await page
    .getByRole("button", {
      name: `Revisar proposta ${proposalTitle}`,
      exact: true,
    })
    .click();
  const proposalReview = page.getByRole("heading", {
    name: `Revisão da proposta: ${proposalTitle}`,
    exact: true,
  });
  await proposalReview.waitFor();
  await page
    .getByRole("button", {
      name: `Fechar detalhes de ${proposalTitle}`,
      exact: true,
    })
    .click();
  assert.equal(await proposalReview.count(), 0);
  await page
    .getByRole("tab", { name: "Planejamento de turmas", exact: true })
    .click();
  await page.locator("#m23-panel-classes").waitFor({ state: "visible" });
  await page.getByText("Nenhuma turma operacional", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "Pré-visualizar planejamento", exact: true })
    .click();
  const planningChecks = page.locator(
    "#m23-panel-classes [aria-live='polite'] > div",
  );
  assert.equal(await planningChecks.count(), 6);
  await page
    .getByText("Curso aprovado e responsável definido · pendente", {
      exact: true,
    })
    .waitFor();
  await page
    .getByText(
      "A pré-visualização não registra turma, data, capacidade ou responsável.",
      {
        exact: true,
      },
    )
    .waitFor();

  assert.deepEqual(apiRequests, [], "Os protótipos não podem chamar API");
  assert.deepEqual(pageErrors, [], "As rotas não podem emitir erro de página");
  process.stdout.write(
    "PASS M21 estoque e foco; M22 detalhe de proposta; M23 revisão contextual e planejamento; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
