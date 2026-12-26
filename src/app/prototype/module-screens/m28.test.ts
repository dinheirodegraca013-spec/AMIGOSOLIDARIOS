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

function setSearch(value: string) {
  const input = container.querySelector<HTMLInputElement>("#m28-demo-filter");
  if (!input) throw new Error("Campo de busca não encontrado");
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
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
    const toggle = container.querySelector<HTMLButtonElement>(
      'button[aria-controls="m28-details-M28-demo-receitas"]',
    );
    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    expect(toggle?.getAttribute("aria-label")).toBe(
      "Ver controles de Recebimento — exemplo sem valor",
    );
    expect(toggle?.getAttribute("aria-controls")).toBeTruthy();
    expect(
      container
        .querySelector("#m28-details-M28-demo-receitas")
        ?.hasAttribute("hidden"),
    ).toBe(true);
    clickButton("Ver controles deste exemplo");
    expect(toggle?.getAttribute("aria-expanded")).toBe("true");
    expect(toggle?.getAttribute("aria-label")).toBe(
      "Ocultar controles de Recebimento — exemplo sem valor",
    );
    expect(
      container
        .querySelector("#m28-details-M28-demo-receitas")
        ?.hasAttribute("hidden"),
    ).toBe(false);

    expect(container.textContent).toContain(
      "Fonte, classificação e comprovante",
    );
    expect(container.textContent).toContain(
      "Nenhum lançamento, pagamento ou saldo é criado",
    );

    clickButton("Ocultar controles");
    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    expect(
      container
        .querySelector("#m28-details-M28-demo-receitas")
        ?.hasAttribute("hidden"),
    ).toBe(true);
    expect(
      [...container.querySelectorAll("button")].some((button) =>
        button.textContent?.includes("Lançar pagamento"),
      ),
    ).toBe(false);
  });

  it("fecha detalhes quando a busca oculta e depois restaura um exemplo", () => {
    clickButton("Receitas — fontes e recursos");
    clickButton("Ver controles deste exemplo");
    expect(container.textContent).toContain(
      "Fonte, classificação e comprovante",
    );

    setSearch("sem correspondência");
    expect(container.textContent).toContain(
      "Nenhuma área demonstrativa corresponde aos filtros",
    );
    setSearch("");

    expect(
      container
        .querySelector("#m28-details-M28-demo-receitas")
        ?.hasAttribute("hidden"),
    ).toBe(true);
  });

  it("reconcilia seleção de tela e detalhe quando os registros mudam", () => {
    clickButton("Receitas — fontes e recursos");
    clickButton("Ver controles deste exemplo");

    const updatedModule = {
      ...m28,
      screens: [
        "Visão geral demonstrativa",
        "Despesas — solicitações e comprovantes",
      ],
      records: m28.records.filter((record) =>
        record.values.type.startsWith("Despesa"),
      ),
    };
    act(() =>
      root.render(createElement(M28PrototypeScreen, { module: updatedModule })),
    );

    expect(
      [...container.querySelectorAll("button")]
        .find(
          (button) =>
            button.textContent?.trim() === "Visão geral demonstrativa",
        )
        ?.getAttribute("aria-pressed"),
    ).toBe("true");
    expect(container.querySelectorAll("#m28-demo-areas article")).toHaveLength(
      1,
    );
    expect(
      container.querySelector("#m28-details-M28-demo-receitas"),
    ).toBeNull();

    act(() => root.render(createElement(M28PrototypeScreen, { module: m28 })));
    expect(
      container
        .querySelector("#m28-details-M28-demo-receitas")
        ?.hasAttribute("hidden"),
    ).toBe(true);
  });

  it("limpa a busca e a área selecionada em uma ação", () => {
    clickButton("Receitas — fontes e recursos");
    setSearch("sem correspondência");
    expect(container.querySelectorAll("#m28-demo-areas article")).toHaveLength(
      0,
    );

    clickButton("Limpar filtros");

    expect(container.querySelectorAll("#m28-demo-areas article")).toHaveLength(
      5,
    );
    expect(
      container.querySelector<HTMLInputElement>("#m28-demo-filter")?.value,
    ).toBe("");
    expect(
      [...container.querySelectorAll("button")].find(
        (button) => button.textContent?.trim() === "Limpar filtros",
      )?.disabled,
    ).toBe(true);
  });
});
