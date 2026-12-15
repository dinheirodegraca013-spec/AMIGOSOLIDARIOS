// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m09 } from "../../../lib/prototype/modules/m09";
import { M09PrototypeScreen } from "./m09";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M09PrototypeScreen, { module: m09 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M09 — registro local de atendimento", () => {
  it("adiciona atendimento fictício à fila e informa que não houve gravação real", () => {
    const form = container.querySelector<HTMLFormElement>("form");
    const selects = form?.querySelectorAll("select");
    if (!form || !selects || selects.length !== 4) {
      throw new Error("Formulário demonstrativo incompleto");
    }

    act(() => {
      const values = [
        "Serviço social — exemplo",
        "Em atendimento (candidato)",
        "Orientação administrativa (candidato)",
        "Sim",
      ];
      selects.forEach((select, index) => {
        select.value = values[index] ?? "";
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      form.dispatchEvent(new Event("submit", { bubbles: true }));
    });

    expect(container.textContent).toContain("3 exemplo(s) visível(is)");
    expect(container.textContent).toContain("Agora — demonstração local");
    expect(container.textContent).toContain(
      "Nenhuma pessoa real, API ou registro institucional foi alterado",
    );
  });
});
