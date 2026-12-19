// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m13 } from "../../../lib/prototype/modules/m13";
import { M13PrototypeScreen } from "./m13";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M13PrototypeScreen, { module: m13 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M13 — formulários de Psicologia", () => {
  it("permite alternar F04/F06 e exibe somente os nomes dos campos previstos", () => {
    const serviceSelect =
      container.querySelector<HTMLSelectElement>("#m13-form-select");
    expect(serviceSelect).not.toBeNull();
    if (!serviceSelect) return;

    act(() => {
      serviceSelect.value = "F06";
      serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain("F06 · Psicologia Home Care");
    expect(container.textContent).toContain("Modalidade: Domiciliar");
    expect(container.textContent).toContain(
      "Cartão SUS — restrito e não coletado",
    );
    expect(container.textContent).toContain(
      "Profissional designado — bloqueado",
    );
    expect(container.querySelectorAll("input")).toHaveLength(0);
    expect(container.textContent).toContain(
      "Nenhum dado é solicitado ou salvo",
    );
  });
});
