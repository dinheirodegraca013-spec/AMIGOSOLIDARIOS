// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m04 } from "../../../lib/prototype/modules/m04";
import { M04PrototypeScreen } from "./m04";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M04PrototypeScreen, { module: m04 })));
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

describe("protótipo M04 — registro separado de origem e indicação", () => {
  it("simula origem, indicação, serviço e canal como dimensões independentes", () => {
    const openButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!openButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    selectValue("m04-origin-select", "Evento comunitário");
    selectValue("m04-referral-select", "Sem indicação");
    selectValue("m04-service-select", "Fisioterapia");
    selectValue("m04-channel-select", "Presencial (exemplo)");

    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário demonstrativo ausente");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    const result =
      container.querySelector('[role="status"]')?.textContent ?? "";
    expect(result).toContain("Origem inicial: Evento comunitário");
    expect(result).toContain("Indicação: Sem indicação");
    expect(result).toContain("Serviço procurado: Fisioterapia");
    expect(result).toContain("Canal de contato: Presencial (exemplo)");
    expect(result).toContain("somente nesta tela");
  });
});
