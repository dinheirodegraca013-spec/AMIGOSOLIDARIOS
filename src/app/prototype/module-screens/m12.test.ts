// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m12 } from "../../../lib/prototype/modules/m12";
import { M12PrototypeScreen } from "./m12";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M12PrototypeScreen, { module: m12 })));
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

function pressKey(label: string, key: string) {
  const button = [...container.querySelectorAll("button")].find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Botão não encontrado: ${label}`);
  act(() =>
    button.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })),
  );
}

describe("protótipo M12 — bloqueio clínico", () => {
  it("mantém a área clínica bloqueada sem carregar dados após navegar", () => {
    clickButton("Ver gate de medicina");

    expect(container.textContent).toContain("acesso não habilitado");
    expect(container.textContent).toContain("Nenhuma permissão é herdada");
    expect(container.textContent).toContain("BLOQUEADO");
    expect(container.querySelectorAll("input, textarea")).toHaveLength(0);
  });

  it("move o foco para a aba aberta ao seguir o atalho de área clínica", () => {
    clickButton("Ver gate de medicina");

    const medicineTab =
      container.querySelector<HTMLButtonElement>("#m12-tab-medicine");
    expect(medicineTab?.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(medicineTab);
  });

  it("permite revisar o checklist sem liberar acesso", () => {
    clickButton("Homologação");
    clickButton("Revisar checklist");

    expect(container.textContent).toContain("Esta lista não libera acesso");
    expect(container.textContent).toContain(
      "Não altera permissões nem libera acesso clínico",
    );
    expect(container.textContent).toContain("Acesso clínico bloqueado");
  });

  it("navega pelas abas com teclado sem abrir áreas clínicas", () => {
    pressKey("Visão geral", "ArrowRight");

    const medicineTab = [...container.querySelectorAll('[role="tab"]')].find(
      (tab) => tab.textContent?.trim() === "Medicina",
    );
    expect(medicineTab?.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(medicineTab);
    expect(container.textContent).toContain("Acesso clínico bloqueado");
    expect(container.querySelectorAll("input, textarea")).toHaveLength(0);
  });
});
