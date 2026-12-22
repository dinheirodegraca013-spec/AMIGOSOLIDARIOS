// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m35 } from "../../../lib/prototype/modules/m35";
import { M35PrototypeScreen } from "./m35";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M35PrototypeScreen, { module: m35 })));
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
  return button;
}

function searchReports(value: string) {
  const input = container.querySelector('input[type="search"]');
  if (!input) throw new Error("Campo de busca não encontrado");
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

describe("protótipo M35 — governança da IA gerencial", () => {
  it("filtra somente os exemplos sintéticos e informa quando não há resultado", () => {
    searchReports("solicitações");

    expect(container.textContent).toContain("Resumo agregado de solicitações");
    expect(container.textContent).not.toContain(
      "Tendências operacionais por período",
    );

    searchReports("sem correspondência");
    expect(container.textContent).toContain(
      "Nenhum exemplo fictício corresponde à busca.",
    );
    expect(container.textContent).toContain("0 de 3 exemplos");

    clickButton("Limpar busca");
    expect(container.textContent).toContain("3 de 3 exemplos");
    expect(container.textContent).toContain(
      "Tendências operacionais por período",
    );
  });

  it("explica a situação dos gates sem ativar geração ou conexão de dados", () => {
    clickButton("Governança e riscos");
    clickButton("Mostrar situação dos gates");

    expect(container.textContent).toContain("Nenhum gate foi aprovado");
    expect(container.textContent).toContain("continuam desativados");

    clickButton("Painel demonstrativo");
    const generate = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Gerar análise · desativado"),
    );
    const connect = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Conectar fonte · desativado"),
    );
    expect(generate?.disabled).toBe(true);
    expect(connect?.disabled).toBe(true);
    expect(container.textContent).toContain(
      "Nenhum modelo ou provedor configurado",
    );
  });

  it("navega pelas seções sem chamar APIs", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const sections = [
      ["Fontes e finalidades", "Fontes candidatas sem conexão"],
      ["Revisão humana", "Nenhuma saída foi gerada"],
      ["Governança e riscos", "Usos proibidos"],
      ["Painel demonstrativo", "Nenhum relatório ou processamento existe"],
    ] as const;

    for (const [button, expected] of sections) {
      clickButton(button);
      expect(container.textContent).toContain(expected);
    }

    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
