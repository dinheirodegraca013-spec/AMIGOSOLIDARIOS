// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m28 } from "../../../lib/prototype/modules/m28";
import { M28PrototypeScreen } from "./m28";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M28PrototypeScreen, { module: m28 })));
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

describe("protótipo M28 — controles financeiros informativos", () => {
  it("abre e fecha detalhes dos controles sem criar operações", () => {
    expect(container.querySelectorAll("#m28-demo-areas article")).toHaveLength(
      5,
    );
    clickButton("Receitas — fontes e recursos");
    expect(container.querySelectorAll("#m28-demo-areas article")).toHaveLength(
      1,
    );
    clickButton("Ver controles deste exemplo");

    expect(container.textContent).toContain(
      "Fonte, classificação e comprovante",
    );
    expect(container.textContent).toContain(
      "Nenhum lançamento, pagamento ou saldo é criado",
    );

    clickButton("Ocultar controles");
    expect(container.textContent).not.toContain(
      "Fonte, classificação e comprovante",
    );
    expect(
      [...container.querySelectorAll("button")].some((button) =>
        button.textContent?.includes("Lançar pagamento"),
      ),
    ).toBe(false);
  });
});
