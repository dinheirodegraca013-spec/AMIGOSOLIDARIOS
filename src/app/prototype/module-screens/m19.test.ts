// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m19 } from "../../../lib/prototype/modules/m19";
import { M19PrototypeScreen } from "./m19";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M19PrototypeScreen, { module: m19 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function clickButton(label: string) {
  const button = [...container.querySelectorAll("button")].find(
    (candidate) => candidate.getAttribute("aria-label") === label,
  );
  if (!button) throw new Error(`Botão não encontrado: ${label}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M19 — detalhes compatíveis com filtros", () => {
  it("mantém qualquer ação assistencial desativada até homologação", () => {
    clickButton("Ver detalhes de DEMO-01");

    const detailToggle = container.querySelector<HTMLButtonElement>(
      '[aria-label="Ocultar detalhes de DEMO-01"]',
    );
    expect(detailToggle?.getAttribute("aria-expanded")).toBe("true");
    expect(detailToggle?.getAttribute("aria-controls")).toBe(
      "m19-selected-details",
    );
    expect(container.querySelector("#m19-selected-details")).not.toBeNull();

    const action = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Ação bloqueada até homologação"),
    );

    expect(action).toBeDefined();
    expect(action?.disabled).toBe(true);
  });

  it("remove a referência ARIA ao fechar os detalhes", () => {
    clickButton("Ver detalhes de DEMO-01");
    clickButton("Ocultar detalhes de DEMO-01");

    const detailToggle = container.querySelector<HTMLButtonElement>(
      '[aria-label="Ver detalhes de DEMO-01"]',
    );
    expect(detailToggle?.getAttribute("aria-expanded")).toBe("false");
    expect(detailToggle?.hasAttribute("aria-controls")).toBe(false);
    expect(container.querySelector("#m19-selected-details")).toBeNull();
  });

  it("fecha os detalhes quando o filtro de situação esconde o registro", () => {
    clickButton("Ver detalhes de DEMO-02");
    expect(container.textContent).toContain("Detalhes de DEMO-02");

    const filter =
      container.querySelector<HTMLSelectElement>("#m19-status-filter");
    if (!filter) throw new Error("Filtro de situação não encontrado");
    act(() => {
      filter.value = "Em análise";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.textContent).not.toContain("Detalhes de DEMO-02");
  });

  it("atualiza os indicadores demonstrativos conforme o filtro", () => {
    const filter =
      container.querySelector<HTMLSelectElement>("#m19-status-filter");
    if (!filter) throw new Error("Filtro de situação não encontrado");
    act(() => {
      filter.value = "Retorno pendente";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const summary = container.querySelector(
      '[aria-label="Resumo demonstrativo"]',
    );
    if (!summary) throw new Error("Resumo demonstrativo não encontrado");
    const metric = [...summary.querySelectorAll("article")].find(
      (card) =>
        card.querySelector("h3")?.textContent === "Acompanhamentos no recorte",
    );

    expect(metric?.textContent).toContain("1");
    expect(container.textContent).toContain("Retornos pendentes no recorte1");
  });

  it("fecha os detalhes ao alterar a pesquisa", () => {
    clickButton("Ver detalhes de DEMO-01");
    const search = container.querySelector<HTMLInputElement>("#m19-search");
    if (!search) throw new Error("Campo de pesquisa não encontrado");
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "DEMO-02");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.textContent).not.toContain("Detalhes de DEMO-01");
  });

  it("limpa pesquisa e situação e restaura os três exemplos", () => {
    const search = container.querySelector<HTMLInputElement>("#m19-search");
    const filter =
      container.querySelector<HTMLSelectElement>("#m19-status-filter");
    if (!search || !filter)
      throw new Error("Controles de filtro não encontrados");

    act(() => {
      search.value = "DEMO-02";
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => {
      filter.value = "Em análise";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);

    const clear = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    if (!clear) throw new Error("Ação de limpar filtros não encontrada");
    act(() => clear.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(search.value).toBe("");
    expect(filter.value).toBe("Todos");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(
      m19.records.length,
    );
  });
});
