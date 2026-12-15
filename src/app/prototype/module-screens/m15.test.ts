// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m15 } from "../../../lib/prototype/modules/m15";
import { M15PrototypeScreen } from "./m15";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M15PrototypeScreen, { module: m15 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M15 — fila domiciliar local", () => {
  it("atualiza o resumo ao selecionar outra solicitação fictícia", () => {
    const secondRequest = [...container.querySelectorAll("ul button")].find(
      (button) => button.textContent?.includes("HC-DEMO-02"),
    );
    if (!secondRequest) throw new Error("Segunda solicitação fictícia ausente");

    act(() =>
      secondRequest.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).toContain(
      "HC-DEMO-02 · Psicologia domiciliar",
    );
    expect(container.textContent).toContain("Região fictícia B");
    expect(m15.records[1]?.values.request).toBe(
      "HC-DEMO-02 · Psicologia domiciliar",
    );
  });

  it("mantém a designação bloqueada e informa os gates", () => {
    const reviewButton = [...container.querySelectorAll("button")].find(
      (button) =>
        button.textContent?.trim() === "Simular revisão de designação",
    );
    if (!reviewButton) throw new Error("Ação demonstrativa não encontrada");

    act(() =>
      reviewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).toContain("Designação bloqueada");
    expect(container.textContent).toContain("vínculo profissional ativo");
    expect(m15.records).toHaveLength(2);
  });
});
