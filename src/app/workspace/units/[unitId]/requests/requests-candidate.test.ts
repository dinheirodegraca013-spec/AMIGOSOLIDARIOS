// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPreviewFields, RequestsCandidate } from "./requests-candidate";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("M07 candidate screen", () => {
  it("lets staff select a form and see field labels without collecting values", () => {
    const html = renderToStaticMarkup(
      createElement(RequestsCandidate, {
        unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      }),
    );
    expect(html).toContain("Solicitações e protocolos");
    expect(html).toContain("Consultando disponibilidade do módulo");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('id="request-form"');
    expect(html).toContain("Equipamentos hospitalares");
    expect(html).not.toContain("<input");
    expect(html).not.toContain("<textarea");
    expect(html).not.toContain("CPF");
  });

  it("omits restricted fields from the selected form preview", () => {
    const fields = getPreviewFields("F02");
    const labels = fields.map((field) => field.label);
    expect(
      fields.every(
        (field) => !field.restricted && !field.requiresApprovedAccess,
      ),
    ).toBe(true);
    expect(labels).toContain("Nome");
    expect(labels).not.toContain("RG");
    expect(labels).not.toContain("CPF");
    expect(labels).not.toContain("Cartão SUS");
  });

  it("keeps request submission disabled while consultation and sending await approval", () => {
    const html = renderToStaticMarkup(
      createElement(RequestsCandidate, {
        unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      }),
    );
    expect(html).toContain(
      "Consulta e envio aguardam homologação institucional",
    );
    expect(html).toContain("disabled");
    expect(html).toContain("Enviar solicitação (bloqueado)");
  });

  it("updates field labels from F01 to F04 without enabling submission", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ ok: false }, { status: 403 }));
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(container.querySelector("ul")?.textContent).not.toContain(
      "Profissional designado",
    );
    const selector =
      container.querySelector<HTMLSelectElement>("#request-form");
    if (!selector) throw new Error("Request form selector not found");
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(selector, "F04");
      selector.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelector("h3")?.textContent).toBe("Psicologia");
    expect(container.querySelector("ul")?.textContent).toContain(
      "Profissional designado",
    );
    expect(container.querySelector("ul")?.textContent).not.toContain("CPF");
    expect(
      container.querySelector<HTMLButtonElement>('button[type="button"]')
        ?.disabled,
    ).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests",
      expect.objectContaining({ cache: "no-store" }),
    );
  });
});
