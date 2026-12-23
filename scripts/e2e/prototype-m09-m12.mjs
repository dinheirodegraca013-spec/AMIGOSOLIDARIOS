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
  await page
    .getByRole("button", { name: "Adicionar atendimento fictício" })
    .click();
  await page.locator("#m09-required-fields-error").waitFor();
  for (const [label, id] of [
    ["Serviço fictício", "m09-service"],
    ["Situação candidata", "m09-status"],
    ["Resultado administrativo candidato", "m09-outcome"],
  ]) {
    assert.equal(
      await page.getByLabel(label).getAttribute("aria-invalid"),
      "true",
      `${label} precisa anunciar a validação quando vazio`,
    );
    assert.equal(
      await page.getByLabel(label).getAttribute("aria-describedby"),
      `m09-required-fields-error ${id}-error`,
      `${label} precisa apontar para a mensagem de validação`,
    );
    await page.locator(`#${id}-error`).waitFor({ state: "visible" });
  }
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

  await page.goto(`${base}/prototype/m10`, { waitUntil: "networkidle" });
  const followUpSummary = page.locator('[aria-live="polite"]').first();
  await page.getByLabel("Pesquisar exemplos").fill("SOL-EXEMPLO-01");
  assert.match(
    await followUpSummary.textContent(),
    /^1 de 2 exemplos visíveis$/,
  );
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  assert.match(
    await followUpSummary.textContent(),
    /^2 de 2 exemplos visíveis$/,
  );

  await page.goto(`${base}/prototype/m11`, { waitUntil: "networkidle" });
  const agendaSummary = page.locator('[aria-live="polite"]');
  await page.locator("#m11-service-filter").selectOption({
    label: "Fisioterapia — exemplo fictício",
  });
  await page.locator("#m11-unit-filter").selectOption({
    label: "Unidade Norte — fictícia",
  });
  await page.locator("#m11-professional-filter").selectOption({
    label: "Profissional Beta — fictício",
  });
  await page.getByRole("button", { name: "Lista", exact: true }).click();
  await page.getByRole("button", { name: "Mês", exact: true }).click();
  assert.match(await agendaSummary.textContent(), /Mês .* · 2 exemplos/);
  assert.equal(
    await page
      .getByRole("button", { name: "Lista", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page.getByRole("button", { name: "Dia", exact: true }).click();
  assert.match(await agendaSummary.textContent(), /Dia .* · 0 exemplos/);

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
    "PASS M09 valida e registra atendimento local; M10 pesquisa/limpa; M11 filtra e alterna visualização; M12 mantém o gate clínico; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
