// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import UnitRequestsPage from "./page";
import { getPreviewFields, RequestsCandidate } from "./requests-candidate";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/server", () => ({ connection: vi.fn(async () => undefined) }));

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
  it("accepts only a single valid beneficiary UUID from the page link", async () => {
    const valid = await UnitRequestsPage({
      params: Promise.resolve({
        unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      }),
      searchParams: Promise.resolve({
        beneficiaryId: "BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBBBB",
      }),
    });
    expect(valid.props.initialBeneficiaryId).toBe(
      "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    );
    expect(valid.key).toBe("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(valid.props.invalidBeneficiaryLink).toBe(false);

    for (const beneficiaryId of ["not-a-uuid", ["bbbbbbbb", "cccccccc"]]) {
      const result = await UnitRequestsPage({
        params: Promise.resolve({
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
        searchParams: Promise.resolve({ beneficiaryId }),
      });
      expect(result.props.initialBeneficiaryId).toBeUndefined();
      expect(result.props.invalidBeneficiaryLink).toBe(true);
    }
  });

  it("renders an explicit minimal submission form without beneficiary PII fields", () => {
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
    expect(html).toContain('id="request-beneficiary-id"');
    expect(html).toContain('id="request-referral"');
    expect(html).toContain("Enviar solicitação");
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

  it("shows the selected form's safe field preview in the actual screen", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(Response.json({ ok: false }, { status: 403 })),
      );
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const selector =
      container.querySelector<HTMLSelectElement>("#request-form");
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    if (!selector || !submit) throw new Error("Request form controls missing");
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(selector, "F04");
      selector.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const preview = container.querySelector(
      "#request-preview-heading",
    )?.parentElement;
    expect(preview?.textContent).toContain("Psicologia");
    expect(preview?.textContent).toContain("Profissional designado");
    expect(preview?.textContent).toContain(
      "Data do cadastro — gerada pelo servidor",
    );
    expect(preview?.textContent).not.toMatch(/\b(?:RG|CPF|Cartão SUS)\b/);
    expect(submit.disabled).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(
      fetchMock.mock.calls.some(([, init]) => init?.method === "POST"),
    ).toBe(false);
  });

  it("announces an invalid beneficiary ID and associates the message with its field", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      Promise.resolve(Response.json({ ok: false }, { status: 403 })),
    );
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const beneficiary = container.querySelector<HTMLInputElement>(
      "#request-beneficiary-id",
    );
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    if (!beneficiary || !submit) throw new Error("Request form fields missing");

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(beneficiary, "not-a-uuid");
      beneficiary.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(beneficiary.getAttribute("aria-invalid")).toBe("true");
    expect(beneficiary.getAttribute("aria-describedby")).toBe(
      "request-beneficiary-id-error",
    );
    expect(container.textContent).toContain(
      "Informe um ID interno de beneficiário válido.",
    );
    expect(submit.disabled).toBe(true);
  });

  it("shows equipment only for F08 and keeps sending disabled until required inputs exist", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(Response.json({ ok: false }, { status: 403 })),
      );
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const selector =
      container.querySelector<HTMLSelectElement>("#request-form");
    if (!selector) throw new Error("Request form selector not found");
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(selector, "F08");
      selector.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const beneficiary = container.querySelector<HTMLInputElement>(
      "#request-beneficiary-id",
    );
    const equipment =
      container.querySelector<HTMLInputElement>("#request-equipment");
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    expect(equipment).not.toBeNull();
    expect(submit?.disabled).toBe(true);
    if (!beneficiary || !equipment) throw new Error("Required fields missing");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests?page=1&pageSize=25",
      expect.objectContaining({ cache: "no-store" }),
    );

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(beneficiary, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
      beneficiary.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(submit?.disabled).toBe(true);

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(equipment, "Andador sintético");
      equipment.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(submit?.disabled).toBe(false);

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(equipment, "E".repeat(201));
      equipment.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(equipment.getAttribute("aria-invalid")).toBe("true");
    expect(equipment.getAttribute("aria-describedby")).toBe(
      "request-equipment-error",
    );
    expect(
      container.querySelector("#request-equipment-error")?.textContent,
    ).toContain("Use até 200 caracteres");
    expect(submit?.disabled).toBe(true);
  });

  it("prefills the handoff UUID without automatically submitting", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(Response.json({ ok: false }, { status: 403 })),
      );
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          initialBeneficiaryId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(
      container.querySelector<HTMLInputElement>("#request-beneficiary-id")
        ?.value,
    ).toBe("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests?page=1&pageSize=25&beneficiaryId=bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      expect.objectContaining({
        cache: "no-store",
        credentials: "same-origin",
      }),
    );
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBeUndefined();
    expect(
      container.querySelector<HTMLButtonElement>('button[type="submit"]')
        ?.disabled,
    ).toBe(false);
  });

  it("clears the draft on unit change and ignores the previous unit read", async () => {
    let resolveFirstRead: ((response: Response) => void) | undefined;
    const firstRead = new Promise<Response>((resolve) => {
      resolveFirstRead = resolve;
    });
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementationOnce(() => firstRead)
      .mockImplementation(() =>
        Promise.resolve(Response.json({ ok: false }, { status: 403 })),
      );

    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          initialBeneficiaryId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        }),
      );
    });
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(
      container.querySelector<HTMLInputElement>("#request-beneficiary-id")
        ?.value,
    ).toBe("");
    expect(container.textContent).toContain(
      "A consulta foi negada pelas permissões atuais",
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await act(async () => {
      resolveFirstRead?.(Response.json({ ok: false }, { status: 503 }));
      await firstRead;
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(container.textContent).toContain(
      "A consulta foi negada pelas permissões atuais",
    );
    expect(container.textContent).not.toContain(
      "Não foi possível validar o acesso ao módulo",
    );
  });

  it("does not show a prior unit submit result in the newly selected unit", async () => {
    let resolvePriorSubmit: ((response: Response) => void) | undefined;
    const priorSubmit = new Promise<Response>((resolve) => {
      resolvePriorSubmit = resolve;
    });
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementationOnce(() =>
        Promise.resolve(Response.json({ ok: false }, { status: 403 })),
      )
      .mockImplementationOnce(() => priorSubmit)
      .mockImplementation(() =>
        Promise.resolve(Response.json({ ok: false }, { status: 403 })),
      );

    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          initialBeneficiaryId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    const form = container.querySelector("form");
    if (!form) throw new Error("Request form missing");
    await act(async () => {
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      await Promise.resolve();
    });

    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    await act(async () => {
      resolvePriorSubmit?.(
        Response.json(
          { ok: true, id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd" },
          { status: 201 },
        ),
      );
      await priorSubmit;
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(container.textContent).not.toContain("Solicitação registrada");
    expect(container.querySelector('[role="status"]')?.textContent).toBe(
      "A consulta foi negada pelas permissões atuais. Nenhum histórico foi exibido.",
    );
  });

  it("renders scoped request metadata and loads status-only history", async () => {
    const requestId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    const request = {
      id: requestId,
      status: "open",
      formId: "F01",
      formVersion: 1,
      createdAt: "2026-12-21T04:00:00.000Z",
    };
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation((input) => {
        const url = String(input);
        if (url.endsWith(`/requests/${requestId}`))
          return Promise.resolve(
            Response.json({
              ok: true,
              request,
              events: [
                {
                  type: "created",
                  previousStatus: null,
                  nextStatus: "open",
                  occurredAt: request.createdAt,
                },
              ],
            }),
          );
        return Promise.resolve(
          Response.json({
            ok: true,
            page: 1,
            pageSize: 25,
            requests: [request],
          }),
        );
      });
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          initialBeneficiaryId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(container.textContent).toContain(`Protocolo ${requestId}`);
    expect(container.textContent).toContain("Formulário F01 · Aberta");
    const historyButton = container.querySelector<HTMLButtonElement>(
      `button[aria-controls="request-history-${requestId}"]`,
    );
    if (!historyButton) throw new Error("Request history control missing");
    await act(async () => {
      historyButton.click();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(container.textContent).toContain("Solicitação criada");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      `/api/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests/${requestId}`,
    );
  });

  it("submits only request fields and reports the server-side access gate", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(Response.json({ ok: false }, { status: 403 })),
      );
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const beneficiary = container.querySelector<HTMLInputElement>(
      "#request-beneficiary-id",
    );
    if (!beneficiary) throw new Error("Beneficiary ID field missing");
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(beneficiary, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
      beneficiary.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const form = container.querySelector("form");
    if (!form) throw new Error("Request form missing");
    await act(async () => {
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests",
      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          beneficiaryId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          formId: "F01",
          formVersion: 1,
          referral: null,
        }),
      }),
    );
    expect(container.textContent).toContain(
      "O envio foi negado pelas permissões atuais",
    );
  });

  it("sends only one request when submit fires twice before the response", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ ok: false }, { status: 403 }));
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          initialBeneficiaryId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const form = container.querySelector("form");
    if (!form) throw new Error("Request form missing");
    await act(async () => {
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });

    expect(
      fetchMock.mock.calls.filter(([, init]) => init?.method === "POST"),
    ).toHaveLength(1);
  });

  it("counts referral length in Unicode characters before submission", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(Response.json({ ok: false }, { status: 403 })),
      );
    await act(async () => {
      root.render(
        createElement(RequestsCandidate, {
          unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const beneficiary = container.querySelector<HTMLInputElement>(
      "#request-beneficiary-id",
    );
    const referral =
      container.querySelector<HTMLInputElement>("#request-referral");
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    if (!beneficiary || !referral || !submit)
      throw new Error("Required request fields missing");

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(beneficiary, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
      beneficiary.dispatchEvent(new Event("input", { bubbles: true }));
      setter?.call(referral, "😀".repeat(201));
      referral.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(referral.getAttribute("aria-invalid")).toBe("true");
    expect(referral.getAttribute("aria-describedby")).toBe(
      "request-referral-error",
    );
    expect(
      container.querySelector("#request-referral-error")?.textContent,
    ).toContain("Use até 200 caracteres");
    expect(submit.disabled).toBe(true);
    expect(container.textContent).toContain("Use até 200 caracteres");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
