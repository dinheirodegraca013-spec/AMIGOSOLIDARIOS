// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m34 } from "../../../lib/prototype/modules/m34";
import { M34PrototypeScreen } from "./m34";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M34PrototypeScreen, { module: m34 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("M34 — recortes gerenciais bloqueados", () => {
  it("oculta indicadores e gráficos ao selecionar um recorte bloqueado", () => {
    const button = [...container.querySelectorAll("nav button")].find(
      (item) => item.textContent?.trim() === "Saúde — bloqueado",
    );
    if (!button)
      throw new Error("A tela de Saúde bloqueada não foi encontrada");

    act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(container.textContent).toContain("Recorte indisponível");
    expect(container.textContent).toContain(
      "Nenhum indicador, gráfico ou dado",
    );
    expect(container.textContent).not.toContain("Gráfico demonstrativo");
    expect(container.textContent).not.toContain(
      "Catálogo de indicadores candidatos",
    );
  });

  it("fecha a definição quando a busca muda para outro recorte", () => {
    const reviewButton = container.querySelector("tbody button");
    if (!reviewButton)
      throw new Error("Nenhum indicador candidato foi encontrado");

    act(() =>
      reviewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!search) throw new Error("A busca do catálogo não foi encontrada");

    act(() => {
      const setInputValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setInputValue?.call(search, "sem correspondência");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it("fecha a definição pelo teclado com Escape", () => {
    const reviewButton = container.querySelector("tbody button");
    if (!reviewButton)
      throw new Error("Nenhum indicador candidato foi encontrado");

    act(() =>
      reviewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });

    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it("move o foco ao diálogo e o devolve ao botão de origem", () => {
    const reviewButton =
      container.querySelector<HTMLButtonElement>("tbody button");
    if (!reviewButton)
      throw new Error("Nenhum indicador candidato foi encontrado");

    reviewButton.focus();
    act(() =>
      reviewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    const closeButton = container.querySelector<HTMLButtonElement>(
      '[role="dialog"] button[aria-label="Fechar detalhes"]',
    );
    expect(closeButton).not.toBeNull();
    expect(document.activeElement).toBe(closeButton);

    act(() =>
      closeButton?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(document.activeElement).toBe(reviewButton);
  });

  it("mostra o indicador atual e fecha se ele sair dos registros", () => {
    const record = m34.records[0];
    if (!record) throw new Error("Nenhum indicador candidato foi encontrado");
    const reviewButton = container.querySelector("tbody button");
    if (!reviewButton)
      throw new Error("Nenhum botão de revisão foi encontrado");

    act(() =>
      reviewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      record.values.indicator,
    );

    const updatedRecord = {
      ...record,
      values: { ...record.values, indicator: "Indicador atualizado" },
    };
    const updatedModule = {
      ...m34,
      records: [updatedRecord, ...m34.records.slice(1)],
    };
    act(() =>
      root.render(createElement(M34PrototypeScreen, { module: updatedModule })),
    );
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Indicador atualizado",
    );

    const withoutRecord = {
      ...updatedModule,
      records: updatedModule.records.slice(1),
    };
    act(() =>
      root.render(createElement(M34PrototypeScreen, { module: withoutRecord })),
    );
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    act(() =>
      root.render(createElement(M34PrototypeScreen, { module: updatedModule })),
    );
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it("mantém uma tela ativa válida quando a lista de telas é atualizada", () => {
    const blockedScreen = [...container.querySelectorAll("nav button")].find(
      (item) => item.textContent?.trim() === "Saúde — bloqueado",
    );
    if (!blockedScreen) throw new Error("Tela bloqueada não encontrada");
    act(() =>
      blockedScreen.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Recorte indisponível");

    const primaryScreen = m34.screens[0];
    if (!primaryScreen) throw new Error("Tela principal não encontrada");
    const updatedModule = { ...m34, screens: [primaryScreen] };
    act(() =>
      root.render(createElement(M34PrototypeScreen, { module: updatedModule })),
    );

    const activeButton = container.querySelector<HTMLButtonElement>(
      'nav button[aria-current="page"]',
    );
    expect(activeButton?.textContent).toBe(primaryScreen);
    expect(container.textContent).not.toContain("Recorte indisponível");
    expect(container.textContent).toContain("Gráfico demonstrativo");
  });
});
