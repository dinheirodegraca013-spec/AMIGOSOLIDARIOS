// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m24 } from "../../../lib/prototype/modules/m24";
import { M24PrototypeScreen } from "./m24";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M24PrototypeScreen, { module: m24 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function clickButton(label: string) {
  const button = [...container.querySelectorAll("button")].find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Botão não encontrado: ${label}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M24 — seleção de eventos", () => {
  it("mantém o filtro ligado ao rótulo após a padronização", () => {
    expect(
      container.querySelector<HTMLSelectElement>("#m24-stage-filter"),
    ).not.toBeNull();
    expect(
      container.querySelector('label[for="m24-stage-filter"]'),
    ).not.toBeNull();
  });

  it("mantém rótulos de indicadores únicos", () => {
    const labels = m24.metrics.map((metric) => metric.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it("aplica o filtro de etapa também à contagem do calendário", () => {
    const day22 = [...container.querySelectorAll("button")].find((button) =>
      button.getAttribute("aria-label")?.startsWith("22 de dezembro"),
    );
    expect(day22?.getAttribute("aria-label")).toContain("1 exemplo fictício");

    const filter =
      container.querySelector<HTMLSelectElement>("#m24-stage-filter");
    if (!filter) throw new Error("Filtro de etapa não encontrado");
    act(() => {
      filter.value = "Preparação";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const filteredDay22 = [...container.querySelectorAll("button")].find(
      (button) =>
        button.getAttribute("aria-label")?.startsWith("22 de dezembro"),
    );
    expect(filteredDay22?.getAttribute("aria-label")).toContain(
      "0 exemplos fictícios",
    );
    expect(container.textContent).toContain("1 exemplo fictício visível");
  });

  it("preserva a etapa selecionada ao navegar para um mês sem exemplos", () => {
    const filter =
      container.querySelector<HTMLSelectElement>("#m24-stage-filter");
    if (!filter) throw new Error("Filtro de etapa não encontrado");

    act(() => {
      filter.value = "Preparação";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    clickButton("→");

    expect(filter.value).toBe("Preparação");
    expect(
      [...filter.options].some((option) => option.value === "Preparação"),
    ).toBe(true);
    expect(container.textContent).toContain("0 exemplos fictícios visíveis");
  });

  it("limpa os detalhes quando o filtro oculta o evento selecionado", () => {
    clickButton("Lista");
    const eventTitle = m24.records[0]?.values.title;
    const otherStage = m24.records[1]?.values.stage;
    if (!eventTitle || !otherStage) {
      throw new Error("Exemplos fictícios esperados não encontrados");
    }

    const eventButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.includes(eventTitle),
    );
    if (!eventButton) throw new Error("Evento demonstrativo não encontrado");
    act(() =>
      eventButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.querySelector("#m24-detail-title")).not.toBeNull();

    const filter =
      container.querySelector<HTMLSelectElement>("#m24-stage-filter");
    if (!filter) throw new Error("Filtro de etapa não encontrado");
    act(() => {
      filter.value = otherStage;
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelector("#m24-detail-title")).toBeNull();
    expect(container.textContent).not.toContain(eventTitle);
  });

  it("limpa a etapa e a data selecionadas de uma vez", () => {
    const day18 = [...container.querySelectorAll("button")].find((button) =>
      button.getAttribute("aria-label")?.startsWith("18 de dezembro"),
    );
    if (!day18) throw new Error("Data demonstrativa não encontrada");
    act(() => day18.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    const filter =
      container.querySelector<HTMLSelectElement>("#m24-stage-filter");
    if (!filter) throw new Error("Filtro de etapa não encontrado");
    act(() => {
      filter.value = "Preparação";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain("Limpar filtros");
    clickButton("Limpar filtros");

    expect(filter.value).toBe("all");
    expect(day18.getAttribute("aria-pressed")).toBe("false");
    expect(container.textContent).toContain("2 exemplos fictícios visíveis");
  });
});
