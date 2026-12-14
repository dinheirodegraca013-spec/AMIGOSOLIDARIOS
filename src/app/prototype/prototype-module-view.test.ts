// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrototypeModule } from "@/lib/prototype/types";
import { PrototypeModuleView } from "./prototype-module-view";

const module: PrototypeModule = {
  id: "M99",
  name: "Módulo demonstrativo",
  group: "Demonstração",
  description: "Exemplo sintético para validar ações locais.",
  maturity: "candidate",
  screens: ["Visão geral", "Lista demonstrativa"],
  metrics: [],
  fields: [],
  columns: [{ id: "label", label: "Registro demonstrativo" }],
  records: [{ id: "M99-demo-1", values: { label: "Registro sintético" } }],
  flow: ["Etapa demonstrativa"],
  actions: ["Abrir formulário demonstrativo", "Ação bloqueada"],
};

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(PrototypeModuleView, { module })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("ações do protótipo visual", () => {
  it("renderiza ações declaradas e informa quando a simulação é local", () => {
    expect(
      container.querySelector('[aria-label="Ações da demonstração"]'),
    ).not.toBeNull();
    const action = [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Abrir formulário demonstrativo",
    );
    expect(action).toBeDefined();

    act(() =>
      action?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).toContain("simulação local");
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it("mantém ação bloqueada sem abrir formulário ou alterar registros", () => {
    const beforeRows = container.querySelectorAll("tbody tr").length;
    const action = [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Ação bloqueada",
    );
    expect(action).toBeDefined();

    act(() =>
      action?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).toContain("permanece indisponível");
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(container.querySelectorAll("tbody tr").length).toBe(beforeRows);
  });
});
