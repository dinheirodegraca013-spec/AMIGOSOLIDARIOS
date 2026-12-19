// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m14 } from "../../../lib/prototype/modules/m14";
import { M14PrototypeScreen } from "./m14";

let root: Root;
let container: HTMLDivElement;

function clickButton(label: string) {
  const button = [...container.querySelectorAll("button")].find((item) =>
    item.textContent?.includes(label),
  );
  if (!button) throw new Error(`Button ${label} not found`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M14PrototypeScreen, { module: m14 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M14 — agenda demonstrativa", () => {
  it("filtra exemplos por modalidade sem sugerir disponibilidade real", () => {
    clickButton("Agenda fictícia");
    const filter = container.querySelector<HTMLSelectElement>(
      "#m14-modality-filter",
    );
    if (!filter) throw new Error("Modality filter not found");

    act(() => {
      filter.value = "Domiciliar";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelectorAll("#m14-agenda-title + p")).toHaveLength(1);
    expect(container.querySelectorAll("ul li")).toHaveLength(1);
    expect(container.textContent).toContain("Bloco demonstrativo 02");
    expect(container.textContent).toContain(
      "Isso não representa horários disponíveis",
    );
    expect(container.textContent).toContain("acesso clínico bloqueado");
  });

  it("abre e fecha a explicação de um cartão fictício", () => {
    clickButton("Agenda fictícia");
    clickButton("Ver explicação");

    expect(container.textContent).toContain(
      "Não é um horário, reserva ou compromisso disponível.",
    );
    expect(
      container.querySelector('button[aria-expanded="true"]'),
    ).not.toBeNull();

    clickButton("Ocultar explicação");
    expect(container.textContent).not.toContain(
      "Não é um horário, reserva ou compromisso disponível.",
    );
  });

  it("mantém aria-controls válido ao abrir e fechar uma explicação", () => {
    clickButton("Agenda fictícia");
    const toggle = container.querySelector<HTMLButtonElement>(
      "button[aria-expanded]",
    );
    if (!toggle) throw new Error("Explanation toggle not found");

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBeNull();

    clickButton("Ver explicação");
    const detailsId = toggle.getAttribute("aria-controls");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(detailsId).not.toBeNull();
    expect(
      detailsId ? document.getElementById(detailsId) : null,
    ).not.toBeNull();

    clickButton("Ocultar explicação");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBeNull();
    expect(detailsId ? document.getElementById(detailsId) : null).toBeNull();
  });

  it("limpa os detalhes abertos quando o filtro oculta o exemplo", () => {
    clickButton("Agenda fictícia");
    clickButton("Ver explicação");

    const filter = container.querySelector<HTMLSelectElement>(
      "#m14-modality-filter",
    );
    if (!filter) throw new Error("Modality filter not found");

    act(() => {
      filter.value = "Domiciliar";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain("Bloco demonstrativo 02");
    expect(container.textContent).not.toContain(
      "Este cartão existe apenas para demonstrar a interface.",
    );
  });

  it("não reabre detalhes ao retornar para a agenda após trocar de seção", () => {
    clickButton("Agenda fictícia");
    clickButton("Ver explicação");
    expect(container.textContent).toContain(
      "Este cartão existe apenas para demonstrar a interface.",
    );

    clickButton("Campos candidatos");
    clickButton("Agenda fictícia");

    expect(container.textContent).not.toContain(
      "Este cartão existe apenas para demonstrar a interface.",
    );
  });
});
