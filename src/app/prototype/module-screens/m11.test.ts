// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m11 } from "../../../lib/prototype/modules/m11";
import { M11PrototypeScreen } from "./m11";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn());
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M11PrototypeScreen, { module: m11 })));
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

function selectValue(id: string, value: string) {
  const select = container.querySelector<HTMLSelectElement>(`#${id}`);
  if (!select) throw new Error(`Campo não encontrado: ${id}`);
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("M11 — agenda demonstrativa", () => {
  it("filtra exemplos por serviço e unidade e abre somente o detalhe correspondente", () => {
    clickButton("Lista");
    selectValue("m11-service-filter", "Fisioterapia — exemplo fictício");
    selectValue("m11-unit-filter", "Unidade Norte — fictícia");

    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(container.querySelector("tbody")?.textContent).not.toContain(
      "Psicologia — exemplo fictício",
    );

    const detailsButton = [...container.querySelectorAll("tbody button")].find(
      (button) => button.textContent?.trim() === "Ver exemplo",
    );
    if (!detailsButton) throw new Error("Detalhe demonstrativo não encontrado");
    act(() =>
      detailsButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    const detail = container.querySelector("#m11-demo-detail-heading");
    expect(detail?.parentElement?.textContent).toContain(
      "Conflito ilustrativo",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("filtra por profissional com controle associado e tabela nomeada", () => {
    clickButton("Lista");
    selectValue("m11-professional-filter", "Profissional Beta — fictício");

    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(container.querySelector("tbody")?.textContent).not.toContain(
      "Profissional Alfa — fictício",
    );
    expect(
      container.querySelector('label[for="m11-professional-filter"]'),
    ).not.toBeNull();
    expect(container.querySelector("table caption")?.textContent).toContain(
      "Exemplos fictícios",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("limpa a seleção ao mudar semana e oferece retorno à semana demonstrativa", () => {
    expect(container.textContent).toContain("Semana 14/12/2026 a 20/12/2026");
    clickButton("Lista");
    const detailsButton = container.querySelector("tbody button");
    if (!detailsButton) throw new Error("Exemplo inicial não encontrado");
    act(() =>
      detailsButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.querySelector("#m11-demo-detail-heading")).not.toBeNull();

    clickButton("Próxima semana");
    expect(container.querySelector("#m11-demo-detail-heading")).toBeNull();
    expect(container.textContent).toContain("Semana 21/12/2026 a 27/12/2026");
    expect(container.textContent).toContain("0 exemplos");

    clickButton("Semana demonstrativa");
    expect(container.textContent).toContain("4 exemplos");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("limpa o anúncio de detalhes quando um filtro invalida a seleção", () => {
    clickButton("Lista");
    const detailsButton = container.querySelector("tbody button");
    if (!detailsButton) throw new Error("Exemplo inicial não encontrado");
    act(() =>
      detailsButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    const liveAnnouncements = () =>
      [...container.querySelectorAll('[aria-live="polite"]')].map(
        (node) => node.textContent,
      );
    expect(
      liveAnnouncements().some((text) =>
        text?.includes("Detalhes de um cenário fictício"),
      ),
    ).toBe(true);

    selectValue("m11-service-filter", "Fisioterapia — exemplo fictício");

    expect(container.querySelector("#m11-demo-detail-heading")).toBeNull();
    expect(
      liveAnnouncements().some((text) =>
        text?.includes("Detalhes de um cenário fictício"),
      ),
    ).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });
});
