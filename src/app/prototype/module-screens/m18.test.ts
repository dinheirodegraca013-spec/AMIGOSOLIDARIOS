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
  it("adiciona apenas um identificador sintético como rascunho local", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const input = container.querySelector<HTMLInputElement>(
      "#m18-draft-identifier",
    );
    const form = input?.closest("form");
    if (!input || !form)
      throw new Error("Formulário de rascunho não encontrado");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, "veiculo-demo-03");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });

    expect(container.textContent).toContain("VEICULO-DEMO-03");
    expect(container.textContent).toContain("rascunho local");
    expect(container.textContent).toContain(
      "não representa cadastro ou disponibilidade institucional",
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejeita identificador que não use o prefixo sintético", () => {
    const input = container.querySelector<HTMLInputElement>(
      "#m18-draft-identifier",
    );
    const form = input?.closest("form");
    if (!input || !form)
      throw new Error("Formulário de rascunho não encontrado");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, "ABC1234");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });

    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "Use um identificador sintético",
    );
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(container.textContent).not.toContain("ABC1234");
  });

  it("rejeita identificador sintético já presente nos exemplos", () => {
    const input = container.querySelector<HTMLInputElement>(
      "#m18-draft-identifier",
    );
    const form = input?.closest("form");
    if (!input || !form)
      throw new Error("Formulário de rascunho não encontrado");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, "VEICULO-DEMO-01");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "já está na lista",
    );
  });

  it("mostra os valores candidatos alterados no preview local", () => {
    const setField = (id: string, value: string) => {
      const input = container.querySelector<HTMLInputElement>(`#${id}`);
      if (!input) throw new Error(`Campo ${id} não encontrado`);
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      act(() => {
        setter?.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
    };
    const setSelect = (id: string, value: string) => {
      const select = container.querySelector<HTMLSelectElement>(`#${id}`);
      if (!select) throw new Error(`Campo ${id} não encontrado`);
      act(() => {
        select.value = value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
    };
    setField("m18-draft-identifier", "VEICULO-DEMO-04");
    setField("m18-draft-make", "Marca teste");
    setField("m18-draft-model", "Modelo teste");
    setField("m18-draft-year", "2022");
    setField("m18-draft-category", "Categoria teste");
    setField("m18-draft-capacity", "5");
    setField("m18-draft-odometer", "900");
    setSelect("m18-draft-availability", "Exemplo: em manutenção");
    setSelect("m18-draft-conservation", "Exemplo: requer vistoria");

    const form = container.querySelector("#m18-draft-heading")?.closest("form");
    if (!form) throw new Error("Formulário de rascunho não encontrado");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    const detail = container.querySelector("aside")?.textContent ?? "";
    expect(detail).toContain("Marca teste Modelo teste");
    expect(detail).toContain("Categoria teste — exemplo não homologado");
    expect(detail).toContain("Exemplo: em manutenção — rascunho local");
    expect(detail).toContain("Exemplo: requer vistoria — rascunho local");
    expect(detail).toContain("900 — valor fictício");
    expect(detail).toContain("2022");
    expect(detail).toContain("5");
  });

  it("reabre, cancela e salva somente o rascunho sintético local", () => {
    const setField = (id: string, value: string) => {
      const input = container.querySelector<HTMLInputElement>(`#${id}`);
      if (!input) throw new Error(`Campo ${id} não encontrado`);
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      act(() => {
        setter?.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
    };
    const submit = () => {
      const form = container
        .querySelector<HTMLFormElement>("#m18-draft-heading")
        ?.closest("form");
      if (!form) throw new Error("Formulário M18 não encontrado");
      act(() =>
        form.dispatchEvent(
          new Event("submit", { bubbles: true, cancelable: true }),
        ),
      );
    };

    setField("m18-draft-identifier", "VEICULO-DEMO-09");
    setField("m18-draft-make", "Marca inicial");
    setField("m18-draft-model", "Modelo inicial");
    submit();
    const original = container.querySelector("aside")?.textContent ?? "";
    expect(original).toContain("VEICULO-DEMO-09");

    const edit = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "Editar rascunho local",
    );
    if (!edit) throw new Error("Ação de edição local não encontrada");
    act(() => edit.click());
    expect(
      container.querySelector<HTMLInputElement>("#m18-draft-identifier")?.value,
    ).toBe("VEICULO-DEMO-09");
    expect(
      container.querySelector<HTMLInputElement>("#m18-draft-make")?.value,
    ).toBe("Marca inicial");
    expect(
      container.querySelector<HTMLInputElement>("#m18-draft-model")?.value,
    ).toBe("Modelo inicial");

    setField("m18-draft-identifier", "VEICULO-DEMO-01");
    submit();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "já está na lista",
    );
    const cancel = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "Cancelar edição",
    );
    if (!cancel) throw new Error("Ação de cancelar edição não encontrada");
    act(() => cancel.click());
    expect(
      container.querySelector<HTMLInputElement>("#m18-draft-identifier")?.value,
    ).toBe("");
    expect(
      container.querySelector<HTMLInputElement>("#m18-draft-make")?.value,
    ).toBe("Marca fictícia A");
    expect(container.querySelector("aside")?.textContent).toContain(
      "VEICULO-DEMO-09",
    );

    if (!edit.isConnected) throw new Error("Ação de edição local indisponível");
    act(() => edit.click());
    setField("m18-draft-make", "Marca alterada");
    act(() =>
      container
        .querySelector<HTMLButtonElement>("#m18-draft-heading")
        ?.closest("form")
        ?.requestSubmit(),
    );
    expect(container.querySelector("aside")?.textContent).toContain(
      "Marca alterada Modelo inicial",
    );
    expect(container.querySelector("aside")?.textContent).not.toContain(
      "Marca inicial Modelo inicial",
    );
  });

  it("mantém o destino de aria-controls presente ao recolher o fluxo", () => {
    const toggle = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.includes("Ver etapas propostas"),
    );
    if (!toggle) throw new Error("Controle do fluxo não encontrado");

    expect(toggle.getAttribute("aria-controls")).toBe("m18-proposed-flow");
    expect(document.getElementById("m18-proposed-flow")).not.toBeNull();
    expect(
      document.getElementById("m18-proposed-flow")?.hasAttribute("hidden"),
    ).toBe(true);

    act(() => toggle.click());

    expect(
      document.getElementById("m18-proposed-flow")?.hasAttribute("hidden"),
    ).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("resume e filtra somente os exemplos demonstrativos", () => {
    const maintenance = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.includes("Em manutenção — exemplo"),
    );
    if (!maintenance) throw new Error("Resumo de manutenção não encontrado");

    expect(maintenance.textContent).toContain("1");
    expect(
      container.querySelectorAll('[aria-label="Veículos demonstrativos"] li'),
    ).toHaveLength(2);

    act(() => maintenance.click());

    expect(
      container.querySelectorAll('[aria-label="Veículos demonstrativos"] li'),
    ).toHaveLength(1);
    expect(container.querySelector("aside")?.textContent).toContain(
      "VEICULO-DEMO-02",
    );
    expect(container.textContent).toContain(
      "não representam a frota institucional",
    );
  });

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
