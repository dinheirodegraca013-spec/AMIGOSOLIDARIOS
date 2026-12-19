// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m33 } from "../../../lib/prototype/modules/m33";
import { M33PrototypeScreen } from "./m33";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M33PrototypeScreen, { module: m33 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M33 — histórico de prévias em sessão", () => {
  it("registra prévias locais sem sugerir envio ou persistência", () => {
    expect(container.textContent).toContain(
      "Nenhuma prévia foi aberta nesta sessão.",
    );

    const button = [...container.querySelectorAll("button")].find((item) =>
      item.textContent?.includes("Exibir prévia local"),
    );
    if (!button) throw new Error("Botão de prévia não encontrado");

    act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(container.textContent).toContain("Histórico desta sessão");
    expect(container.textContent).toContain(
      "Solicitação administrativa sem responsável",
    );
    expect(container.textContent).toContain("Prévia local · não enviada");
    expect(container.textContent).toContain("não representa envio ou entrega");
  });

  it("permite limpar o histórico local da sessão", () => {
    const previewButton = [...container.querySelectorAll("button")].find(
      (item) => item.textContent?.includes("Exibir prévia local"),
    );
    const clearButton = [...container.querySelectorAll("button")].find((item) =>
      item.textContent?.includes("Limpar histórico desta sessão"),
    );
    if (!previewButton || !clearButton)
      throw new Error("Ações de prévia/histórico não encontradas");

    expect(clearButton.disabled).toBe(true);
    act(() =>
      previewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(clearButton.disabled).toBe(false);
    expect(container.textContent).toContain("Prévia local · não enviada");

    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain(
      "Nenhuma prévia foi aberta nesta sessão.",
    );
    expect(clearButton.disabled).toBe(true);
  });
});
