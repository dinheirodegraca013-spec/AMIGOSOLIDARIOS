// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m18 } from "../../../lib/prototype/modules/m18";
import { M18PrototypeScreen } from "./m18";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M18PrototypeScreen, { module: m18 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M18 — seleção coerente com filtros", () => {
  it("abre o detalhe do primeiro veículo que corresponde à pesquisa", () => {
    const filter = container.querySelector<HTMLSelectElement>(
      "#m18-availability-filter",
    );
    if (!filter) throw new Error("Filtro de disponibilidade não encontrado");

    act(() => {
      filter.value = "maintenance";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(
      container.querySelectorAll('[aria-label="Veículos demonstrativos"] li'),
    ).toHaveLength(1);
    expect(container.querySelector("aside")?.textContent).toContain(
      "VEICULO-DEMO-02",
    );
    expect(container.querySelector("aside")?.textContent).toContain(
      "Requer vistoria — exemplo",
    );
  });
});
