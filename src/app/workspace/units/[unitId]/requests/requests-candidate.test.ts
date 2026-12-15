// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
      "/api/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests",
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
      "/api/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests",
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
    expect(submit.disabled).toBe(true);
    expect(container.textContent).toContain("Use até 200 caracteres");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
