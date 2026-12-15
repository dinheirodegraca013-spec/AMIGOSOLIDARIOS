// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m20 } from "../../../lib/prototype/modules/m20";
import { M20PrototypeScreen } from "./m20";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn());
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M20PrototypeScreen, { module: m20 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M20 — detalhe local da solicitação", () => {
  it("abre e fecha os detalhes do exemplo selecionado sem alterar concessões", () => {
    const button = [...container.querySelectorAll("tbody button")].find(
      (candidate) => candidate.textContent?.trim() === "DEMO-20-001",
    );
    if (!button) throw new Error("Exemplo M20 não encontrado");

    act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(container.textContent).toContain("Detalhe do exemplo selecionado");
    expect(container.textContent).toContain("Avaliação humana pendente");
    expect(container.textContent).toContain("não avalia elegibilidade");
    expect(fetch).not.toHaveBeenCalled();

    const closeButton = [...container.querySelectorAll("button")].find(
      (candidate) => candidate.textContent?.trim() === "Fechar detalhe",
    );
    if (!closeButton) throw new Error("Fechar detalhe não encontrado");
    act(() =>
      closeButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).not.toContain(
      "Detalhe do exemplo selecionado",
    );
    expect(m20.records[0]?.values.stage).toBe("Avaliação humana pendente");
  });
});
