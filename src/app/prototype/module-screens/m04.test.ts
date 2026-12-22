// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m04 } from "../../../lib/prototype/modules/m04";
import { M04PrototypeScreen } from "./m04";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M04PrototypeScreen, { module: m04 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function selectValue(id: string, value: string) {
  const select = container.querySelector<HTMLSelectElement>(`#${id}`);
  if (!select) throw new Error(`Seletor não encontrado: ${id}`);
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("protótipo M04 — registro separado de origem e indicação", () => {
  it("filtra as categorias sintéticas por dimensão e pesquisa, e limpa os filtros", () => {
    selectValue("m04-dimension-filter", "referral");
    const search = container.querySelector<HTMLInputElement>(
      "#m04-category-search",
    );
    if (!search) throw new Error("Busca de categoria ausente");
    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "instituição");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).toContain("Instituição parceira");
    expect(container.textContent).not.toContain("Procura espontânea");
    expect(container.textContent).toContain(
      "1 categorias demonstrativas visíveis",
    );

    const clearButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    if (!clearButton) throw new Error("Ação para limpar filtros ausente");
    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).toContain(
      "13 categorias demonstrativas visíveis",
    );
  });

  it("simula origem, indicação, serviço e canal como dimensões independentes", () => {
    const liveRegion = container.querySelector<HTMLElement>(
      "#m04-simulated-entry-live",
    );
    expect(liveRegion).toBeTruthy();
    expect(liveRegion?.textContent).toBe("");

    const openButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!openButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    selectValue("m04-beneficiary-select", "BEN-DEMO-002");
    selectValue("m04-origin-select", "Evento comunitário");
    selectValue("m04-referral-select", "Sem indicação");
    selectValue("m04-service-select", "Fisioterapia");
    selectValue("m04-channel-select", "Presencial (exemplo)");

    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário demonstrativo ausente");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    expect(container.querySelector("#m04-simulated-entry-live")).toBe(
      liveRegion,
    );
    expect(liveRegion?.textContent).toContain(
      "Exemplo criado somente nesta tela",
    );
    const result =
      container.querySelector("#m04-simulated-entry")?.textContent ?? "";
    expect(result).toContain("Cadastro central: BEN-DEMO-002");
    expect(result).toContain("Origem inicial: Evento comunitário");
    expect(result).toContain("Indicação: Sem indicação");
    expect(result).toContain("Serviço procurado: Fisioterapia");
    expect(result).toContain("Canal de contato: Presencial (exemplo)");
    expect(result).toContain("somente nesta tela");
  });

  it("mantém origem da visita, solicitação e encaminhamento recebido separadas", () => {
    const openButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!openButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    selectValue("m04-origin-select", "Google");
    selectValue("m04-visit-origin-select", "Escolas");
    selectValue("m04-request-origin-select", "CRAS");
    selectValue("m04-received-referral-origin-select", "CREAS");

    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário demonstrativo ausente");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    const result =
      container.querySelector("#m04-simulated-entry")?.textContent ?? "";
    expect(result).toContain("Origem inicial: Google");
    expect(result).toContain("Origem da visita: Escolas");
    expect(result).toContain("Origem da solicitação: CRAS");
    expect(result).toContain("Origem do encaminhamento recebido: CREAS");
  });

  it("mostra instituição e referência somente para indicação institucional", () => {
    const openButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!openButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    selectValue("m04-referral-select", "Instituição parceira");
    expect(container.querySelector("#m04-referral-institution")).toBeTruthy();
    expect(container.querySelector("#m04-referral-reference")).toBeTruthy();

    selectValue("m04-referral-institution", "INSTITUIÇÃO-DEMO-02");
    const reference = container.querySelector<HTMLInputElement>(
      "#m04-referral-reference",
    );
    if (!reference) throw new Error("Campo de referência ausente");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(reference, "REF-DEMO-001");
      reference.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário demonstrativo ausente");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    const result =
      container.querySelector("#m04-simulated-entry")?.textContent ?? "";
    expect(result).toContain("Instituição de origem: INSTITUIÇÃO-DEMO-02");
    expect(result).toContain("Referência: REF-DEMO-001");
    expect(result).toContain("somente nesta tela");
  });

  it("limpa o exemplo criado e reinicia os campos do formulário", () => {
    const openButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!openButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    selectValue("m04-beneficiary-select", "BEN-DEMO-002");
    selectValue("m04-origin-select", "Google");
    selectValue("m04-visit-origin-select", "Escolas");
    selectValue("m04-request-origin-select", "CRAS");
    selectValue("m04-received-referral-origin-select", "CREAS");
    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário demonstrativo ausente");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );
    expect(container.textContent).toContain("Cadastro central: BEN-DEMO-002");

    const resetButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar exemplo e reiniciar",
    );
    if (!resetButton) throw new Error("Ação para reiniciar exemplo ausente");
    act(() =>
      resetButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(
      container.querySelector<HTMLElement>("#m04-simulated-entry-live")
        ?.textContent,
    ).toBe("");
    expect(container.querySelector("#m04-simulated-entry")).toBeNull();

    const reopenedButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!reopenedButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      reopenedButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(
      container.querySelector<HTMLSelectElement>("#m04-beneficiary-select")
        ?.value,
    ).toBe("BEN-DEMO-001");
    expect(
      container.querySelector<HTMLSelectElement>("#m04-origin-select")?.value,
    ).toBe("Procura espontânea");
    expect(
      container.querySelector<HTMLSelectElement>("#m04-visit-origin-select")
        ?.value,
    ).toBe("Procura espontânea");
    expect(
      container.querySelector<HTMLSelectElement>("#m04-request-origin-select")
        ?.value,
    ).toBe("Procura espontânea");
    expect(
      container.querySelector<HTMLSelectElement>(
        "#m04-received-referral-origin-select",
      )?.value,
    ).toBe("Não informado");
  });

  it("remove o resultado anterior ao iniciar uma nova simulação", () => {
    const openButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!openButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário demonstrativo ausente");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );
    expect(
      container.querySelector("#m04-simulated-entry-live")?.textContent,
    ).toContain("Exemplo criado somente nesta tela");

    const beginAgainButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!beginAgainButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      beginAgainButton.dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );

    expect(
      container.querySelector<HTMLElement>("#m04-simulated-entry-live")
        ?.textContent,
    ).toBe("");
    expect(container.querySelector("#m04-simulated-entry")).toBeNull();
    expect(container.querySelector("form")).toBeTruthy();
  });

  it("rejects a non-synthetic referral reference with an accessible error", () => {
    const openButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!openButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    selectValue("m04-referral-select", "Instituição parceira");
    const reference = container.querySelector<HTMLInputElement>(
      "#m04-referral-reference",
    );
    if (!reference) throw new Error("Campo de referência ausente");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(reference, "nome-pessoa@exemplo.com");
      reference.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário demonstrativo ausente");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    expect(reference.getAttribute("aria-invalid")).toBe("true");
    expect(
      container.querySelector("#m04-referral-reference-error")?.textContent,
    ).toContain("REF-DEMO-001");
    expect(container.querySelector("#m04-simulated-entry")).toBeNull();
    expect(
      container.querySelector("#m04-simulated-entry-live")?.textContent,
    ).toBe("");
  });

  it("normalizes a valid synthetic referral reference", () => {
    const openButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova simulação",
    );
    if (!openButton) throw new Error("Ação de nova simulação ausente");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    selectValue("m04-referral-select", "Instituição parceira");
    const reference = container.querySelector<HTMLInputElement>(
      "#m04-referral-reference",
    );
    if (!reference) throw new Error("Campo de referência ausente");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(reference, " ref-demo-ab12 ");
      reference.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário demonstrativo ausente");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    expect(
      container.querySelector("#m04-simulated-entry")?.textContent,
    ).toContain("Referência: REF-DEMO-AB12");
  });
});
