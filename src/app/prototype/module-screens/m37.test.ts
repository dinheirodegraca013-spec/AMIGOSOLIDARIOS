// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m37 } from "../../../lib/prototype/modules/m37";
import { M37PrototypeScreen } from "./m37";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M37PrototypeScreen, { module: m37 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function selectExample(record: string) {
  const button = [...container.querySelectorAll("tbody button")].find(
    (candidate) => candidate.textContent?.includes(record),
  );
  if (!button)
    throw new Error(`Registro demonstrativo não encontrado: ${record}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M37 — consulta de itens fictícios", () => {
  it("mantém cada aria-controls apontando para um detalhe existente", () => {
    const controlledButtons = () =>
      [...container.querySelectorAll<HTMLButtonElement>("tbody button")].filter(
        (button) => button.hasAttribute("aria-controls"),
      );

    expect(controlledButtons()).toHaveLength(0);

    selectExample("F08 de exemplo");

    const controls = controlledButtons();
    expect(controls).toHaveLength(1);
    expect(controls[0]?.getAttribute("aria-controls")).toBe(
      "m37-selected-record",
    );
    expect(
      container.querySelector(`#${controls[0]?.getAttribute("aria-controls")}`),
    ).not.toBeNull();

    selectExample("F08 de exemplo");
    expect(controlledButtons()).toHaveLength(0);
  });

  it("abre e fecha detalhes sem executar movimentação", () => {
    selectExample("F08 de exemplo");

    const exampleButton = [...container.querySelectorAll("tbody button")].find(
      (candidate) => candidate.textContent?.includes("F08 de exemplo"),
    );
    expect(exampleButton?.getAttribute("aria-expanded")).toBe("true");

    expect(container.textContent).toContain("Detalhes do exemplo selecionado");
    expect(container.textContent).toContain("Cadeira de rodas (item fictício)");
    expect(container.textContent).toContain("Nenhuma movimentação");
    expect(container.textContent).toContain(
      "Validar critérios e alçada após homologação",
    );
    expect(
      [...container.querySelectorAll<HTMLButtonElement>("button")].some(
        (button) =>
          /reservar|entregar|devolver/i.test(button.textContent ?? ""),
      ),
    ).toBe(false);

    const closeButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Fechar detalhes",
    );
    if (!closeButton) throw new Error("Ação de fechar detalhes não encontrada");
    act(() =>
      closeButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.querySelector("#m37-selected-record")).toBeNull();
  });

  it("fecha os detalhes ao acionar novamente o mesmo item", () => {
    selectExample("F08 de exemplo");
    selectExample("F08 de exemplo");

    const exampleButton = [...container.querySelectorAll("tbody button")].find(
      (candidate) => candidate.textContent?.includes("F08 de exemplo"),
    );
    expect(exampleButton?.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector("#m37-selected-record")).toBeNull();
  });

  it("limpa detalhes ao filtrar por estado", () => {
    selectExample("F08 de exemplo");
    const filter =
      container.querySelector<HTMLSelectElement>("#m37-status-filter");
    if (!filter) throw new Error("Filtro de estado não encontrado");

    act(() => {
      filter.value = "Estado e disponibilidade não definidos";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelector("#m37-selected-record")).toBeNull();
    expect(container.textContent).toContain("1 de 3 itens fictícios");
  });

  it("limpa busca e estado e restaura a lista", () => {
    const search = container.querySelector<HTMLInputElement>("#m37-search");
    const filter =
      container.querySelector<HTMLSelectElement>("#m37-status-filter");
    if (!search || !filter)
      throw new Error("Controles de filtro não encontrados");

    act(() => {
      search.value = "Cadeira de rodas";
      search.dispatchEvent(new Event("input", { bubbles: true }));
      search.dispatchEvent(new Event("change", { bubbles: true }));
      filter.value = "Solicitação demonstrativa; análise pendente";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    selectExample("F08 de exemplo");
    expect(container.querySelector("#m37-selected-record")).not.toBeNull();

    const clear = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    if (!clear) throw new Error("Ação de limpar filtros não encontrada");
    act(() => clear.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(search.value).toBe("");
    expect(filter.value).toBe("all");
    expect(container.querySelector("#m37-selected-record")).toBeNull();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(
      m37.records.length,
    );
  });

  it("fecha os detalhes com Escape", () => {
    selectExample("F08 de exemplo");
    expect(container.querySelector("#m37-selected-record")).not.toBeNull();

    act(() =>
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })),
    );

    expect(container.querySelector("#m37-selected-record")).toBeNull();
  });
});
