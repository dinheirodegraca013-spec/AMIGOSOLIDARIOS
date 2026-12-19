// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m29 } from "../../../lib/prototype/modules/m29";
import { M29PrototypeScreen } from "./m29";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M29PrototypeScreen, { module: m29 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M29 — metadados documentais", () => {
  it("filtra exemplos por estado e informa quando não há resultado", () => {
    const filter = [...container.querySelectorAll<HTMLLabelElement>("label")]
      .find((label) => label.textContent?.includes("Estado demonstrativo"))
      ?.querySelector("select");
    if (!filter) throw new Error("Filtro de estado não encontrado");

    act(() => {
      filter.value = "Revisão institucional pendente";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain("Termo administrativo — exemplo");
    expect(container.textContent).not.toContain(
      "Documento patrimonial — exemplo",
    );
  });

  it("abre apenas metadados sintéticos e mantém upload desativado", () => {
    const button = [...container.querySelectorAll("button")].find(
      (item) => item.textContent?.trim() === "Ver metadados",
    );
    if (!button) throw new Error("Ação de metadados não encontrada");

    act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(container.textContent).toContain(
      "nenhum conteúdo de arquivo foi aberto",
    );
    expect(
      [...container.querySelectorAll("button")]
        .find((item) => item.textContent?.includes("Enviar arquivo"))
        ?.hasAttribute("disabled"),
    ).toBe(true);
  });

  it("limpa seleção e aviso ao filtrar para outro registro", () => {
    const button = [...container.querySelectorAll("button")].find(
      (item) => item.textContent?.trim() === "Ver metadados",
    );
    if (!button) throw new Error("Ação de metadados não encontrada");

    act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(container.textContent).toContain(
      "metadados fictícios foram selecionados",
    );

    const filter = [...container.querySelectorAll<HTMLLabelElement>("label")]
      .find((label) => label.textContent?.includes("Estado demonstrativo"))
      ?.querySelector("select");
    if (!filter) throw new Error("Filtro de estado não encontrado");

    act(() => {
      filter.value = "Classificação pendente";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).not.toContain(
      "metadados fictícios foram selecionados",
    );
    expect(container.textContent).not.toContain(
      "Termo administrativo — exemplo",
    );
  });

  it("does not reopen stale metadata after the selected record is removed and restored", () => {
    const button = [...container.querySelectorAll("button")].find(
      (item) => item.textContent?.trim() === "Ver metadados",
    );
    const selected = m29.records[0];
    if (!button || !selected)
      throw new Error("Exemplo documental não encontrado");

    act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(
      container.querySelector(
        '[aria-label="Metadados do exemplo selecionado"]',
      ),
    ).not.toBeNull();

    const withoutSelected = {
      ...m29,
      records: m29.records.filter(({ id }) => id !== selected.id),
    };
    act(() =>
      root.render(
        createElement(M29PrototypeScreen, { module: withoutSelected }),
      ),
    );
    expect(
      container.querySelector(
        '[aria-label="Metadados do exemplo selecionado"]',
      ),
    ).toBeNull();
    expect(container.textContent).not.toContain(
      "metadados fictícios foram selecionados",
    );

    act(() => root.render(createElement(M29PrototypeScreen, { module: m29 })));
    expect(
      container.querySelector(
        '[aria-label="Metadados do exemplo selecionado"]',
      ),
    ).toBeNull();
  });

  it("closes selected metadata when an updated record no longer matches the active filter", () => {
    const filter = [...container.querySelectorAll<HTMLLabelElement>("label")]
      .find((label) => label.textContent?.includes("Estado demonstrativo"))
      ?.querySelector("select");
    if (!filter) throw new Error("Filtro de estado não encontrado");

    act(() => {
      filter.value = "Revisão institucional pendente";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const visibleButton = [...container.querySelectorAll("button")].find(
      (item) => item.textContent?.trim() === "Ver metadados",
    );
    if (!visibleButton) throw new Error("Registro filtrado não encontrado");
    act(() =>
      visibleButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(
      container.querySelector(
        '[aria-label="Metadados do exemplo selecionado"]',
      ),
    ).not.toBeNull();

    const updatedModule = {
      ...m29,
      records: m29.records.map((record) =>
        record.id === "M29-demo-1"
          ? {
              ...record,
              values: { ...record.values, status: "Classificação pendente" },
            }
          : record,
      ),
    };
    act(() =>
      root.render(createElement(M29PrototypeScreen, { module: updatedModule })),
    );

    expect(
      container.querySelector(
        '[aria-label="Metadados do exemplo selecionado"]',
      ),
    ).toBeNull();
  });

  it("busca somente metadados demonstrativos e permite limpar a busca", () => {
    const search = container.querySelector<HTMLInputElement>(
      'input[aria-label="Buscar metadados fictícios"]',
    );
    if (!search) throw new Error("Busca de metadados não encontrada");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "patrimonial");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).toContain("Documento patrimonial — exemplo");
    expect(container.textContent).not.toContain(
      "Termo administrativo — exemplo",
    );
    expect(container.textContent).toContain("1 de 2 exemplos fictícios");

    const clearButton = [...container.querySelectorAll("button")].find(
      (item) => item.textContent?.trim() === "Limpar busca e filtros",
    );
    if (!clearButton) throw new Error("Ação de limpeza não encontrada");

    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(search.value).toBe("");
    expect(container.textContent).toContain("2 de 2 exemplos fictícios");
  });
});
