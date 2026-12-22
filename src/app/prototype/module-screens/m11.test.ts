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

function selectRange(value: "day" | "week" | "month") {
  const label = value === "day" ? "Dia" : value === "week" ? "Semana" : "Mês";
  clickButton(label);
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

  it("navega por dia e mostra apenas exemplos da data selecionada", () => {
    selectRange("day");
    expect(container.textContent).toContain("Dia 14 de dezembro de 2026");
    expect(container.textContent).toContain("1 exemplos");
    clickButton("Dia anterior");
    expect(container.textContent).toContain("Dia 13 de dezembro de 2026");
    expect(container.textContent).toContain("0 exemplos");
    clickButton("Próximo dia");
    expect(container.textContent).toContain("Dia 14 de dezembro de 2026");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("navega por mês e volta para semana alinhada à segunda-feira", () => {
    selectRange("month");
    expect(container.textContent).toContain("Mês dezembro de 2026");
    expect(container.textContent).toContain("4 exemplos");
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1);
    clickButton("Próximo mês");
    expect(container.textContent).toContain("Mês janeiro de 2027");
    expect(container.textContent).toContain("0 exemplos");
    selectRange("week");
    expect(container.textContent).toContain("Semana 28/12/2026 a 03/01/2027");
    expect(container.querySelectorAll('[aria-label^="Seg 28 "]')).toHaveLength(
      1,
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("não pula fevereiro ao navegar mensalmente a partir do dia 31", () => {
    selectRange("day");
    for (let day = 0; day < 48; day += 1) clickButton("Próximo dia");
    expect(container.textContent).toContain("Dia 31 de janeiro de 2027");
    selectRange("month");
    clickButton("Próximo mês");
    expect(container.textContent).toContain("Mês fevereiro de 2027");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("gera e limpa uma proposta local sem reservar vaga nem chamar API", () => {
    const select = container.querySelector<HTMLSelectElement>(
      "#m11-proposal-event",
    );
    if (!select) throw new Error("Seletor de faixa sintética ausente");
    const form = select.closest("form");
    if (!form) throw new Error("Formulário de proposta ausente");

    act(() => form.dispatchEvent(new Event("submit", { bubbles: true })));
    expect(container.textContent).not.toContain("Proposta fictícia em memória");

    selectValue("m11-proposal-event", "agenda-demo-02");
    selectValue("m11-proposal-modality", "Domiciliar — proposta, sem operação");
    selectValue("m11-proposal-status", "Conflito simulado — requer revisão");
    const resource = container.querySelector<HTMLInputElement>(
      "#m11-proposal-resource",
    );
    if (!resource) throw new Error("Campo de recurso candidato ausente");
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    if (!setter) throw new Error("Setter do recurso candidato ausente");
    act(() => {
      setter.call(resource, "Sala demonstrativa — sem reserva");
      resource.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => form.dispatchEvent(new Event("submit", { bubbles: true })));
    expect(container.textContent).toContain("Proposta fictícia em memória");
    expect(container.textContent).toContain("Conflito ilustrativo");
    expect(container.textContent).toContain("Nenhuma vaga foi reservada");
    expect(container.textContent).toContain(
      "Domiciliar — proposta, sem operação",
    );
    expect(container.textContent).toContain("Sala demonstrativa — sem reserva");
    expect(container.textContent).toContain(
      "Conflito simulado — requer revisão",
    );
    expect(fetch).not.toHaveBeenCalled();

    clickButton("Limpar prévia");
    expect(container.textContent).not.toContain("Proposta fictícia em memória");
    expect(fetch).not.toHaveBeenCalled();
  });
});
