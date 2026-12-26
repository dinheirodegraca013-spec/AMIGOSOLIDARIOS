import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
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
const useExistingBuild = process.env.SIGS_E2E_USE_EXISTING_BUILD === "1";
if (useExistingBuild && !existsSync(resolve(".next/BUILD_ID"))) {
  throw new Error("SIGS_E2E_USE_EXISTING_BUILD exige um build em .next");
}
const server = spawn(
  process.execPath,
  [
    nextCli,
    useExistingBuild ? "start" : "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ...(useExistingBuild
        ? {}
        : { SIGS_E2E_TURBOPACK_ROOT: resolve(process.cwd(), "..") }),
    },
    stdio: "ignore",
    windowsHide: true,
  },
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
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) {
      apiRequests.push(request.url());
    }
  });
  await page.goto(url, { waitUntil: "networkidle" });
  assert.equal(
    await page.title(),
    "M24 · Eventos e ações sociais | SIGS Amigos Solidários",
  );

  await page.goto(`http://127.0.0.1:${port}/prototype`, {
    waitUntil: "networkidle",
  });
  const moduleLinks = page.locator('a[href^="/prototype/m"]');
  assert.equal(
    await moduleLinks.count(),
    37,
    "A página deve listar 37 módulos",
  );
  assert.deepEqual(
    await moduleLinks.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")),
    ),
    Array.from(
      { length: 37 },
      (_, index) => `/prototype/m${String(index + 1).padStart(2, "0")}`,
    ),
    "A página deve listar exatamente os links M01–M37",
  );
  await page.goto(`http://127.0.0.1:${port}/prototype/m24`, {
    waitUntil: "networkidle",
  });

  const listButton = page.getByRole("button", { name: "Lista" });
  await listButton.click();
  await page.waitForFunction(
    () => {
      const button = [...document.querySelectorAll("button")].find(
        (candidate) => candidate.textContent?.trim() === "Lista",
      );
      return button?.getAttribute("aria-pressed") === "true";
    },
    undefined,
    { timeout: 5000 },
  );
  const calendarButton = page.getByRole("button", { name: "Calendário" });
  await calendarButton.focus();
  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => {
      const button = [...document.querySelectorAll("button")].find(
        (candidate) => candidate.textContent?.trim() === "Calendário",
      );
      return button?.getAttribute("aria-pressed") === "true";
    },
    undefined,
    { timeout: 5000 },
  );
  await listButton.focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () => {
      const button = [...document.querySelectorAll("button")].find(
        (candidate) => candidate.textContent?.trim() === "Lista",
      );
      return button?.getAttribute("aria-pressed") === "true";
    },
    undefined,
    { timeout: 5000 },
  );

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`http://127.0.0.1:${port}/prototype/m11`, {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Dia", exact: true }).click();
  await page
    .getByText("Dia 14 de dezembro de 2026", { exact: false })
    .waitFor();
  await page.getByRole("button", { name: "Mês", exact: true }).click();
  await page.getByText("Mês dezembro de 2026", { exact: false }).waitFor();
  await page.getByRole("button", { name: "Próximo mês" }).click();
  await page.getByText("Mês janeiro de 2027", { exact: false }).waitFor();
  await page.getByRole("button", { name: "Semana", exact: true }).click();
  await page
    .getByText("Semana 28/12/2026 a 03/01/2027", { exact: false })
    .waitFor();
  const m11Layout = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  assert.ok(
    m11Layout.documentWidth <= m11Layout.viewportWidth + 1,
    `M11 excede o viewport de 375px: ${JSON.stringify(m11Layout)}`,
  );
  assert.deepEqual(apiRequests, [], "M11 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m07`, {
    waitUntil: "networkidle",
  });
  await page
    .locator("#m07-status-filter")
    .selectOption("Recebida (estado candidato)");
  await page
    .getByRole("button", { name: "Avançar estado candidato (simulação local)" })
    .click();
  await page
    .getByText("Selecione um protocolo demonstrativo para abrir seu detalhe.", {
      exact: true,
    })
    .waitFor();
  assert.match(
    await page.locator('[aria-live="polite"]').textContent(),
    /somente nesta sessão/,
  );
  assert.deepEqual(apiRequests, [], "M07 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m06`, {
    waitUntil: "networkidle",
  });
  const firstQueueEntry = page.locator("article").filter({
    hasText: "M06-DEMO-001",
  });
  await firstQueueEntry
    .getByRole("button", { name: "Simular próxima etapa" })
    .click();
  await firstQueueEntry.getByText("Chamado (simulação local)").waitFor();
  await page.getByLabel("Setor demonstrativo").selectOption("Setor exemplo B");
  await page
    .getByRole("article", { name: "Registro fictício M06-DEMO-003" })
    .waitFor();
  assert.equal(
    await page.getByRole("article").count(),
    1,
    "O setor deve filtrar a fila demonstrativa",
  );
  await page
    .getByLabel("Profissional demonstrativo")
    .selectOption("STAFF-DEMO-002");
  await page
    .getByText("Nenhum registro demonstrativo corresponde aos filtros.")
    .waitFor();
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  assert.equal(await page.getByRole("article").count(), 3);
  await page.getByRole("button", { name: "Reiniciar demonstração" }).click();
  await firstQueueEntry.getByText("Aguardando", { exact: true }).waitFor();
  assert.deepEqual(apiRequests, [], "M06 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m08`, {
    waitUntil: "networkidle",
  });
  const m08Trigger = page.getByRole("button", {
    name: "Abrir detalhes de ENC-DEMO-001",
  });
  await m08Trigger.focus();
  await page.keyboard.press("Enter");
  const m08Dialog = page.getByRole("dialog");
  await m08Dialog.waitFor();
  await page.waitForFunction(
    () =>
      document.activeElement?.getAttribute("aria-label") === "Fechar detalhes",
  );
  for (const key of ["Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    assert.equal(
      await m08Dialog.evaluate((dialog) =>
        dialog.contains(document.activeElement),
      ),
      true,
      `M08 deve manter foco no diálogo após ${key}`,
    );
  }
  await page.keyboard.press("Escape");
  await m08Dialog.waitFor({ state: "detached" });
  await page.waitForFunction(
    () =>
      document.activeElement?.getAttribute("aria-label") ===
      "Abrir detalhes de ENC-DEMO-001",
  );
  await page.getByText("ENC-DEMO-001", { exact: false }).first().waitFor();
  assert.deepEqual(apiRequests, [], "M08 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m10`, {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Ver detalhes" }).first().click();
  await page.locator("#m10-record-detail").waitFor();
  await page.locator("#m10-search").fill("SOL-EXEMPLO-02");
  await page.locator("#m10-record-detail").waitFor({ state: "detached" });
  assert.deepEqual(apiRequests, [], "M10 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m01`, {
    waitUntil: "networkidle",
  });
  await page
    .getByRole("button", { name: "Nova unidade demonstrativa" })
    .click();
  const m01Rows = page.locator("tbody tr");
  const m01InitialRows = await m01Rows.count();
  await page.locator("#m01-unit-name").fill("Unidade E2E sintética");
  await page.locator("#m01-unit-code").fill("codigo invalido");
  await page.getByRole("button", { name: "Criar rascunho local" }).click();
  await page.locator("#m01-unit-form-error").waitFor();
  assert.equal(await m01Rows.count(), m01InitialRows);
  await page.locator("#m01-unit-code").fill("DEMO-E2E-01");
  await page.getByRole("button", { name: "Criar rascunho local" }).click();
  await m01Rows.getByText("DEMO-E2E-01", { exact: true }).waitFor();
  assert.deepEqual(apiRequests, [], "M01 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m02`, {
    waitUntil: "networkidle",
  });
  await page
    .getByRole("button", { name: "Criar rascunho demonstrativo" })
    .click();
  await page.locator("#m02-resource").selectOption("Categorias");
  await page.locator("#m02-label").fill("CATEGORIA-DEMO-E2E-01");
  await page.locator("#m02-scope").fill("UNIDADE-SINTETICA-E2E");
  await page.getByRole("button", { name: "Adicionar exemplo" }).click();
  await page
    .locator("tbody")
    .getByText("CATEGORIA-DEMO-E2E-01", { exact: false })
    .waitFor();
  await page
    .getByRole("button", { name: "Editar rascunho local", exact: true })
    .click();
  assert.equal(
    await page.locator("#m02-label").inputValue(),
    "CATEGORIA-DEMO-E2E-01",
  );
  await page.locator("#m02-label").fill("CATEGORIA-DEMO-E2E-02");
  await page.getByRole("button", { name: "Adicionar exemplo" }).click();
  await page
    .locator("tbody")
    .getByText("CATEGORIA-DEMO-E2E-02", { exact: false })
    .waitFor();
  assert.deepEqual(apiRequests, [], "M02 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m18`, {
    waitUntil: "networkidle",
  });
  await page.locator("#m18-draft-identifier").fill("VEICULO-DEMO-E2E01");
  await page.getByRole("button", { name: "Adicionar exemplo local" }).click();
  await page
    .locator("aside")
    .getByText("VEICULO-DEMO-E2E01", { exact: false })
    .waitFor();
  await page
    .getByRole("button", { name: "Editar rascunho local", exact: true })
    .click();
  assert.equal(
    await page.locator("#m18-draft-identifier").inputValue(),
    "VEICULO-DEMO-E2E01",
  );
  await page.getByRole("button", { name: "Cancelar edição" }).click();
  assert.match(
    (await page.locator("aside").textContent()) ?? "",
    /VEICULO-DEMO-E2E01/,
  );
  await page
    .getByRole("button", { name: "Editar rascunho local", exact: true })
    .click();
  await page.locator("#m18-draft-make").fill("Marca E2E alterada");
  await page.getByRole("button", { name: "Salvar edição local" }).click();
  assert.match(
    (await page.locator("aside").textContent()) ?? "",
    /Marca E2E alterada/,
  );
  assert.deepEqual(apiRequests, [], "M18 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m16`, {
    waitUntil: "networkidle",
  });
  await page.locator("#m16-draft-team").selectOption("Equipe fictícia B");
  await page.getByRole("button", { name: "Pré-visualizar rascunho" }).click();
  await page
    .locator('dl[aria-label="Prévia local de equipe sintética"]')
    .getByText("Equipe fictícia B", { exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Limpar prévia" }).click();
  await page
    .locator('dl[aria-label="Prévia local de equipe sintética"]')
    .waitFor({ state: "detached" });
  assert.deepEqual(apiRequests, [], "M16 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m17`, {
    waitUntil: "networkidle",
  });
  await page
    .getByRole("button", { name: "Deslocamentos", exact: true })
    .click();
  await page.locator("#m17-draft-reference").fill("ATIVIDADE-REAL-123");
  await page.getByRole("button", { name: "Pré-visualizar rascunho" }).click();
  await page
    .getByRole("alert")
    .getByText("Use uma referência sintética", { exact: false })
    .waitFor();
  assert.equal(await page.getByRole("status").count(), 0);
  await page.locator("#m17-draft-reference").fill("atividade-demo-e2e01");
  await page.getByRole("button", { name: "Pré-visualizar rascunho" }).click();
  await page
    .getByRole("status")
    .getByText("ATIVIDADE-DEMO-E2E01", { exact: false })
    .waitFor();
  assert.deepEqual(apiRequests, [], "M17 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m35`, {
    waitUntil: "networkidle",
  });
  await page.locator("#m35-report-search").fill("DEMO-ANALISE-02");
  await page
    .locator("tbody")
    .getByText("DEMO-ANALISE-02", { exact: true })
    .waitFor();
  assert.equal(await page.locator("tbody tr").count(), 1);
  assert.equal(
    await page
      .getByRole("button", { name: "Gerar análise · desativado" })
      .isDisabled(),
    true,
  );
  await page.getByRole("button", { name: "Limpar busca" }).click();
  assert.equal(await page.locator("tbody tr").count(), 3);
  assert.deepEqual(apiRequests, [], "M35 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m36`, {
    waitUntil: "networkidle",
  });
  await page
    .getByRole("button", { name: "Rascunho curricular (proposta)" })
    .click();
  await page.locator("#m36-draft-education").fill("Curso fictício E2E");
  const m36Preview = page.getByRole("region", {
    name: "Prévia local — proposta não aprovada",
  });
  await m36Preview.getByText("Curso fictício E2E", { exact: true }).waitFor();
  await page.getByRole("button", { name: "Limpar rascunho fictício" }).click();
  assert.equal(
    await m36Preview.getByText("Não preenchido", { exact: true }).count(),
    6,
  );
  assert.equal(await page.locator("#m36-draft-education").inputValue(), "");
  assert.deepEqual(apiRequests, [], "M36 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m19`, {
    waitUntil: "networkidle",
  });
  await page.locator("#m19-search").fill("DEMO-01");
  await page.getByRole("button", { name: "Ver detalhes de DEMO-01" }).click();
  await page.getByRole("heading", { name: /Detalhes de DEMO-01/ }).waitFor();
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  assert.equal(await page.locator("tbody tr").count(), 3);
  assert.equal(await page.locator("#m19-selected-details").count(), 0);
  assert.deepEqual(apiRequests, [], "M19 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m20`, {
    waitUntil: "networkidle",
  });
  await page.locator("#m20-demo-search").fill("DEMO");
  const m20FirstRow = page.locator("tbody tr").first();
  await m20FirstRow.locator("button").click();
  await page
    .getByRole("heading", { name: "Detalhe do exemplo selecionado" })
    .waitFor();
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  assert.equal(await page.locator("#m20-selected-title").count(), 0);
  assert.deepEqual(apiRequests, [], "M20 não deve chamar APIs");

  await page.goto(`http://127.0.0.1:${port}/prototype/m04`, {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Nova simulação" }).click();
  await page
    .locator("#m04-referral-select")
    .selectOption("Instituição parceira");
  await page.locator("#m04-referral-reference").fill("referência inválida");
  await page.getByRole("button", { name: "Registrar exemplo local" }).click();
  await page.getByRole("alert").getByText("REF-DEMO-001").waitFor();
  assert.equal(await page.locator("#m04-simulated-entry").count(), 0);

  await page.locator("#m04-referral-reference").fill("ref-demo-ab12");
  await page.getByRole("button", { name: "Registrar exemplo local" }).click();
  await page.getByText("Referência: REF-DEMO-AB12", { exact: true }).waitFor();
  assert.deepEqual(apiRequests, [], "O teste não deve chamar APIs");

  const responsiveViewports = [
    { name: "mobile", width: 375, height: 812 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1440, height: 900 },
  ];
  let totalMobileTabStops = 0;
  for (const viewport of responsiveViewports) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    for (let number = 1; number <= 37; number += 1) {
      const moduleId = `m${String(number).padStart(2, "0")}`;
      const routeResponse = await page.goto(
        `http://127.0.0.1:${port}/prototype/${moduleId}`,
        { waitUntil: "networkidle" },
      );
      assert.equal(
        routeResponse?.status(),
        200,
        `${moduleId} deve responder 200`,
      );
      assert.equal(
        await page.locator("main h1").count(),
        1,
        `${moduleId} deve exibir um título principal`,
      );
      assert.equal(
        await page
          .getByText("DEMONSTRAÇÃO — dados fictícios", { exact: false })
          .count(),
        1,
        `${moduleId} deve identificar claramente o ambiente demonstrativo`,
      );
      const unnamedControls = await page
        .locator("button, input, select, textarea")
        .evaluateAll((controls) =>
          controls
            .filter(
              (control) =>
                !String(control.className).includes("error-overlay-pagination"),
            )
            .map((control) => {
              const explicitName =
                control.getAttribute("aria-label") ||
                control.getAttribute("aria-labelledby") ||
                control.getAttribute("title");
              const associatedLabels =
                control instanceof HTMLInputElement ||
                control instanceof HTMLSelectElement ||
                control instanceof HTMLTextAreaElement
                  ? [...(control.labels ?? [])]
                      .map((label) => (label.textContent ?? "").trim())
                      .join(" ")
                  : "";
              const contentName =
                control instanceof HTMLButtonElement
                  ? (control.textContent ?? "").trim()
                  : control instanceof HTMLInputElement &&
                      ["button", "submit", "reset"].includes(control.type)
                    ? control.value.trim()
                    : "";
              return {
                tag: control.tagName.toLowerCase(),
                id: control.id,
                name: explicitName || associatedLabels || contentName,
              };
            })
            .filter((control) => !control.name),
        );
      assert.deepEqual(
        unnamedControls,
        [],
        `${moduleId} tem controles sem nome acessível`,
      );
      if (viewport.name === "mobile") {
        const candidates = await page.evaluate(() => {
          const path = (element) => {
            const parts = [];
            for (
              let current = element;
              current instanceof HTMLElement;
              current = current.parentElement
            ) {
              const siblings = [
                ...(current.parentElement?.children ?? []),
              ].filter((item) => item.tagName === current.tagName);
              parts.unshift(
                `${current.tagName.toLowerCase()}:${siblings.indexOf(current)}`,
              );
            }
            return parts.join("/");
          };
          return [
            ...document.querySelectorAll(
              "a[href], button, input, select, textarea, [tabindex]",
            ),
          ]
            .filter(
              (element) =>
                element instanceof HTMLElement &&
                element.tabIndex >= 0 &&
                !element.matches(":disabled, [hidden], [inert]") &&
                !element.closest("[hidden], [inert]") &&
                element.getClientRects().length > 0,
            )
            .map(path);
        });
        await page.evaluate(() => {
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
        });
        let previousFocus = "";
        let repeatedFocusCount = 0;
        const visitedFocus = new Set();
        for (let tabIndex = 0; tabIndex < 150; tabIndex += 1) {
          await page.keyboard.press("Tab");
          const focus = await page.evaluate(() => {
            const element = document.activeElement;
            const labels =
              element instanceof HTMLInputElement ||
              element instanceof HTMLSelectElement ||
              element instanceof HTMLTextAreaElement
                ? [...(element.labels ?? [])]
                    .map((label) => label.textContent?.trim())
                    .filter(Boolean)
                    .join(" ")
                : "";
            const name =
              element?.getAttribute("aria-label") ||
              labels ||
              element?.textContent?.trim() ||
              "";
            const path = (node) => {
              const parts = [];
              for (
                let current = node;
                current instanceof HTMLElement;
                current = current.parentElement
              ) {
                const siblings = [
                  ...(current.parentElement?.children ?? []),
                ].filter((item) => item.tagName === current.tagName);
                parts.unshift(
                  `${current.tagName.toLowerCase()}:${siblings.indexOf(current)}`,
                );
              }
              return parts.join("/");
            };
            return {
              tag: element?.tagName ?? "",
              type: element instanceof HTMLInputElement ? element.type : "",
              name,
              focusVisible: element?.matches(":focus-visible") ?? false,
              inNextPortal: Boolean(element?.closest("nextjs-portal")),
              signature: element instanceof HTMLElement ? path(element) : "",
            };
          });
          if (
            tabIndex > 0 &&
            (focus.tag === "BODY" || focus.signature === [...visitedFocus][0])
          ) {
            break;
          }
          assert.notEqual(
            focus.tag,
            "BODY",
            `${moduleId} deve receber foco por Tab`,
          );
          assert.notEqual(
            focus.inNextPortal,
            true,
            `${moduleId} não deve focar a ferramenta do Next.js`,
          );
          assert.notEqual(
            focus.name,
            "",
            `${moduleId} deve nomear o controle focado`,
          );
          const repeatedDateSegment =
            focus.signature === previousFocus &&
            focus.tag === "INPUT" &&
            focus.type === "date";
          if (!repeatedDateSegment) {
            assert.equal(
              focus.focusVisible,
              true,
              `${moduleId} deve expor o foco visível após Tab ${tabIndex}: ${focus.tag} ${focus.type} ${focus.name} (${focus.signature})`,
            );
          }
          if (repeatedDateSegment) {
            repeatedFocusCount += 1;
            assert.equal(
              focus.type,
              "date",
              `${moduleId} reteve foco em controle diferente de date`,
            );
            assert.ok(
              repeatedFocusCount <= 4,
              `${moduleId} input[type=date] reteve foco por mais de quatro tentativas`,
            );
          } else {
            repeatedFocusCount = 0;
          }
          previousFocus = focus.signature;
          visitedFocus.add(focus.signature);
        }
        assert.ok(
          visitedFocus.size < 150,
          `${moduleId} excedeu o limite de foco`,
        );
        assert.deepEqual(
          candidates.filter((candidate) => !visitedFocus.has(candidate)),
          [],
          `${moduleId} tem controles visíveis habilitados fora da ordem de Tab`,
        );
        totalMobileTabStops += visitedFocus.size;
      }
      const errorOverlay = await page
        .locator("nextjs-portal")
        .evaluateAll((portals) =>
          portals
            .map((portal) => (portal.textContent ?? "").trim())
            .filter(Boolean),
        );
      assert.deepEqual(
        errorOverlay,
        [],
        `${moduleId} exibe um erro do Next.js`,
      );
      const layout = await page.evaluate(() => ({
        documentWidth: document.documentElement.scrollWidth,
        offenders: [...document.querySelectorAll("body *")]
          .map((element) => ({
            tag: element.tagName.toLowerCase(),
            id: element.id,
            className:
              typeof element.className === "string" ? element.className : "",
            right: Math.round(element.getBoundingClientRect().right),
            position: getComputedStyle(element).position,
            width: Math.round(element.getBoundingClientRect().width),
            overflowX: getComputedStyle(element).overflowX,
            parent: element.parentElement
              ? {
                  tag: element.parentElement.tagName.toLowerCase(),
                  className: element.parentElement.className,
                  right: Math.round(
                    element.parentElement.getBoundingClientRect().right,
                  ),
                  overflowX: getComputedStyle(element.parentElement).overflowX,
                }
              : null,
          }))
          .filter((element) => element.right > window.innerWidth + 1)
          .slice(0, 8),
      }));
      assert.ok(
        layout.documentWidth <= viewport.width + 1,
        `${moduleId} excede o viewport ${viewport.name} de ${viewport.width}px: ${JSON.stringify(layout)}`,
      );
    }
  }
  assert.deepEqual(
    pageErrors,
    [],
    "As telas não devem lançar erros no browser",
  );
  assert.deepEqual(apiRequests, [], "As telas demonstrativas não chamam APIs");

  console.log(
    `PASS: teclado M24 e foco Tab em ${totalMobileTabStops} controles M01–M37; rotas, demonstrações e layout em 375/768/1440px; nenhuma API chamada.`,
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
