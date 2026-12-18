// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m25 } from "../../../lib/prototype/modules/m25";
import { M25PrototypeScreen } from "./m25";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M25PrototypeScreen, { module: m25 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function selectValue(id: string, value: string) {
  const select = container.querySelector<HTMLSelectElement>(`#${id}`);
  if (!select) throw new Error(`Seletor não encontrado: ${id}`);

  act(() => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function clickButton(label: string) {
  const button = [...container.querySelectorAll("button")].find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Botão não encontrado: ${label}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M25 — filtros agregados de RH", () => {
  it("atualiza os indicadores pelo período e unidade fictícios", () => {
    expect(container.textContent).toContain("Vínculos de demonstração12");

    selectValue("m25-scope", "unit-a");
    expect(container.textContent).toContain("Vínculos de demonstração7");

    selectValue("m25-period", "previous");
    expect(container.textContent).toContain("Vínculos de demonstração6");
    expect(container.textContent).toContain("Jornadas em análise (simulação)2");
  });

  it("limpa os filtros e volta ao recorte demonstrativo inicial", () => {
    selectValue("m25-scope", "unit-b");
    selectValue("m25-period", "previous");
    clickButton("Limpar filtros");

    expect(
      container.querySelector<HTMLSelectElement>("#m25-scope")?.value,
    ).toBe("all");
    expect(
      container.querySelector<HTMLSelectElement>("#m25-period")?.value,
    ).toBe("current");
    expect(container.textContent).toContain("Vínculos de demonstração12");
    expect(container.textContent).toContain(
      "Filtros da demonstração reiniciados",
    );
  });

  it("compara os períodos com barras agregadas do escopo selecionado", () => {
    const chart = container.querySelector('[role="img"]');
    expect(chart?.getAttribute("aria-label")).toBe(
      "Comparação fictícia entre os períodos atual e anterior",
    );
    expect(chart?.textContent).toContain("Anterior");
    expect(chart?.textContent).toContain("12");
    expect(chart?.textContent).toContain("10");

    selectValue("m25-scope", "unit-a");

    expect(chart?.textContent).toContain("7");
    expect(chart?.textContent).toContain("6");
    const ties = [...(chart?.querySelectorAll(".grid") ?? [])].find((row) =>
      row.textContent?.includes("Vínculos"),
    );
    expect(
      ties?.querySelector(".bg-emerald-700")?.getAttribute("style"),
    ).toContain("100%");
    expect(
      ties?.querySelector(".bg-slate-400")?.getAttribute("style"),
    ).toContain("85.71428571428571%");
  });
});
