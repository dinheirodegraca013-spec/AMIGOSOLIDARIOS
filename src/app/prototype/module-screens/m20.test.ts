// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m20 } from "../../../lib/prototype/modules/m20";
import { M20PrototypeScreen } from "./m20";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn());
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M20PrototypeScreen, { module: m20 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M20 — detalhe local da solicitação", () => {
  it("mantém aria-controls válido ao mostrar e ocultar as etapas", () => {
    const toggle = [...container.querySelectorAll("button")].find(
      (button) =>
        button.textContent?.trim() === "Ocultar etapas" ||
        button.textContent?.trim() === "Mostrar etapas",
    );
    if (!toggle) throw new Error("Controle de etapas M20 não encontrado");

    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-controls")).toBe("m20-candidate-flow");
    expect(document.getElementById("m20-candidate-flow")).not.toBeNull();

    act(() => toggle.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBeNull();
    expect(document.getElementById("m20-candidate-flow")).toBeNull();

    act(() => toggle.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-controls")).toBe("m20-candidate-flow");
    expect(document.getElementById("m20-candidate-flow")).not.toBeNull();
  });

  it("abre e fecha os detalhes do exemplo selecionado sem alterar concessões", () => {
    const button = [...container.querySelectorAll("tbody button")].find(
      (candidate) => candidate.textContent?.trim() === "DEMO-20-001",
    );
    if (!button) throw new Error("Exemplo M20 não encontrado");

    act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(container.textContent).toContain("Detalhe do exemplo selecionado");
    expect(container.textContent).toContain("Avaliação humana pendente");
    expect(container.textContent).toContain("não avalia elegibilidade");
    expect(fetch).not.toHaveBeenCalled();

    const closeButton = [...container.querySelectorAll("button")].find(
      (candidate) => candidate.textContent?.trim() === "Fechar detalhe",
    );
    if (!closeButton) throw new Error("Fechar detalhe não encontrado");
    act(() =>
      closeButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).not.toContain(
      "Detalhe do exemplo selecionado",
    );
    expect(m20.records[0]?.values.stage).toBe("Avaliação humana pendente");
  });

  it("filtra etapas locais e remove o detalhe quando ele deixa de corresponder", () => {
    const requestButton = [...container.querySelectorAll("tbody button")].find(
      (candidate) => candidate.textContent?.trim() === "DEMO-20-001",
    );
    if (!requestButton) throw new Error("Exemplo M20 não encontrado");
    act(() =>
      requestButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhe do exemplo selecionado");

    const filter =
      container.querySelector<HTMLSelectElement>("#m20-stage-filter");
    if (!filter) throw new Error("Filtro de etapa não encontrado");
    act(() => {
      filter.value = "Lista de espera — exemplo";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.textContent).toContain("DEMO-20-002");
    expect(container.textContent).not.toContain("DEMO-20-001");
    expect(container.textContent).not.toContain(
      "Detalhe do exemplo selecionado",
    );

    const clearFilters = [...container.querySelectorAll("button")].find(
      (candidate) => candidate.textContent?.trim() === "Limpar filtros",
    );
    if (!clearFilters) throw new Error("Limpar filtros não encontrado");
    act(() =>
      clearFilters.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).not.toContain(
      "Detalhe do exemplo selecionado",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("fecha o detalhe quando a pesquisa oculta a solicitação selecionada", () => {
    const request = [...container.querySelectorAll("tbody button")].find(
      (candidate) => candidate.textContent?.trim() === "DEMO-20-001",
    );
    if (!request) throw new Error("Exemplo M20 não encontrado");
    act(() =>
      request.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhe do exemplo selecionado");

    const search =
      container.querySelector<HTMLInputElement>("#m20-demo-search");
    if (!search) throw new Error("Pesquisa M20 não encontrada");
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "DEMO-20-002");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.textContent).toContain("DEMO-20-002");
    expect(container.textContent).not.toContain(
      "Detalhe do exemplo selecionado",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("limpa pesquisa e etapa e restaura todos os exemplos locais", () => {
    const search =
      container.querySelector<HTMLInputElement>("#m20-demo-search");
    const filter =
      container.querySelector<HTMLSelectElement>("#m20-stage-filter");
    if (!search || !filter) throw new Error("Controles M20 não encontrados");

    act(() => {
      search.value = "DEMO-20-001";
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => {
      filter.value = "Avaliação humana pendente";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);

    const clearButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    if (!clearButton) throw new Error("Limpar filtros não encontrado");
    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(search.value).toBe("");
    expect(filter.value).toBe("all");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(
      m20.records.length,
    );
    expect(fetch).not.toHaveBeenCalled();
  });
});
