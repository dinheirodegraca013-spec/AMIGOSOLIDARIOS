// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, type Mock, vi } from "vitest";
import { receptionFormDefinitions } from "../../../../../lib/reception/form-definitions";

const component = Object.values(
  import.meta.glob("./reception-desk.tsx", { eager: true }),
)[0] as typeof import("./reception-desk") | undefined;
const ReceptionDesk = component?.ReceptionDesk ?? (() => null);
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const beneficiaryId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const visitId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
let root: Root;
let container: HTMLDivElement;
let fetchMock: Mock<typeof fetch>;
let currentVisits = [
  {
    id: visitId,
    beneficiaryId,
    beneficiaryName: "Nome sintético",
    checkedInAt: "2026-12-14T12:00:00Z",
    version: 1,
  },
];

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  currentVisits = [
    {
      id: visitId,
      beneficiaryId,
      beneficiaryName: "Nome sintético",
      checkedInAt: "2026-12-14T12:00:00Z",
      version: 1,
    },
  ];
  fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith("/reception"))
        return Response.json({ ok: true, visits: currentVisits });
      if (url.includes("/beneficiaries?"))
        return Response.json({
          ok: true,
          beneficiaries: [
            { id: beneficiaryId, fullName: "Nome sintético", socialName: null },
          ],
          nextPage: null,
        });
      if (url.endsWith("/requests") && init?.method === "POST")
        return Response.json(
          {
            ok: true,
            requestId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
            protocolCode: "REQ-DDDDDDDDDDDD4DDD8DDDDDDDDDDDDDDD",
            protocolCodeStatus: "provisional",
          },
          { status: 201 },
        );
      if (init?.method === "POST")
        return Response.json({ ok: true, id: visitId }, { status: 201 });
      if (init?.method === "PATCH") {
        currentVisits = [];
        return Response.json({ ok: true, id: visitId });
      }
      return Response.json({ ok: false }, { status: 403 });
    });
});
async function settle(delay = 0) {
  await act(async () => new Promise((resolve) => setTimeout(resolve, delay)));
}
async function render() {
  await act(async () => root.render(createElement(ReceptionDesk, { unitId })));
  await settle();
}
async function selectBeneficiary() {
  const input = container.querySelector(
    "#beneficiary-search",
  ) as HTMLInputElement;
  setValue(input, "Nome");
  await settle(300);
  const select = container.querySelector(
    "#beneficiary-choice",
  ) as HTMLSelectElement;
  setValue(select, beneficiaryId);
  await settle();
}
async function selectOfficialForm(formId: string) {
  const select = container.querySelector(
    "#official-form-choice",
  ) as HTMLSelectElement;
  setValue(select, formId);
  await settle();
}
function setValue(
  element: HTMLInputElement | HTMLSelectElement,
  value: string,
) {
  act(() => {
    const proto =
      element instanceof HTMLInputElement
        ? HTMLInputElement.prototype
        : HTMLSelectElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(element, value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  });
}
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("shows open check-ins with unit-local check-out and records no estimated exit", async () => {
  await render();
  expect(container.textContent).toContain("Visitas sem check-out");
  expect(container.textContent).toContain("Nome sintético");
  expect(container.textContent).toContain(
    "permanece aberta, sem horário estimado",
  );
  expect(container.textContent).not.toMatch(
    /diagnóstico|clínic|prioridade|atendimento realizado/i,
  );
  const button = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === "Registrar check-out",
  );
  await act(async () => button?.click());
  await settle();
  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/reception/${visitId}`,
    expect.objectContaining({ method: "PATCH", body: "{}" }),
  );
});

it("searches an existing beneficiary and posts only the selected id for check-in", async () => {
  await render();
  const input = container.querySelector(
    "#beneficiary-search",
  ) as HTMLInputElement;
  setValue(input, "Nome");
  await settle(300);
  const select = container.querySelector(
    "#beneficiary-choice",
  ) as HTMLSelectElement;
  setValue(select, beneficiaryId);
  const form = container.querySelector("form") as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/reception`,
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ beneficiaryId }),
    }),
  );
});

it("renders each official form from the shared field registry", async () => {
  await render();
  expect(container.querySelector("#official-form-choice")).toBeNull();
  await selectBeneficiary();
  const form = container.querySelector(
    '[aria-labelledby="official-form-heading"]',
  ) as HTMLElement;
  expect(
    [...form.querySelectorAll("option")].map((item) => item.value),
  ).toEqual(["", ...receptionFormDefinitions.map((item) => item.id)]);

  for (const definition of receptionFormDefinitions) {
    await selectOfficialForm(definition.id);
    const renderedFields = [...form.querySelectorAll("form label")].map(
      (label) => label.textContent?.trim() ?? "",
    );
    const expectedFields = definition.fields
      .filter(
        (field) =>
          field.visibleByDefault &&
          !field.serverGenerated &&
          !field.requiresApprovedAccess,
      )
      .map((field) => field.label);
    expect(renderedFields).toEqual(expectedFields);
    const renderedText = form.textContent ?? "";
    for (const field of definition.fields.filter(
      (item) => item.requiresApprovedAccess,
    )) {
      expect(renderedFields).not.toContain(field.label);
    }
    expect(renderedText).toContain(definition.name);
    if (definition.fields.some((field) => field.serverGenerated)) {
      expect(renderedText).toContain("Data do cadastro: gerada pelo servidor");
      expect(form.querySelector('input[type="date"]')).toBeNull();
      expect(form.textContent).toContain(
        "alteração não disponível neste fluxo",
      );
    }
  }
});

it("searches by exact identifier without changing it into a name search", async () => {
  await render();
  const mode = container.querySelector(
    "#beneficiary-search-mode",
  ) as HTMLSelectElement;
  setValue(mode, "phone");
  const input = container.querySelector(
    "#beneficiary-search",
  ) as HTMLInputElement;
  setValue(input, "11999999999");
  await settle(300);
  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/beneficiaries?mode=phone&q=11999999999`,
    { cache: "no-store" },
  );
});

it("submits F08 with only central identity, form metadata, referral and equipment", async () => {
  await render();
  await selectBeneficiary();
  await selectOfficialForm("F08");
  setValue(
    container.querySelector("#F08-equipmentRequested") as HTMLInputElement,
    "Cadeira de rodas sintética",
  );
  const form = container.querySelector(
    '[aria-labelledby="official-form-heading"] form',
  ) as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/requests`,
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({
        beneficiaryId,
        formId: "F08",
        formVersion: 1,
        referral: null,
        equipmentRequested: "Cadeira de rodas sintética",
      }),
    }),
  );
  expect(container.textContent).toContain("Protocolo provisório:");
});

it.each(["F01", "F02", "F03", "F04", "F05", "F06", "F07"])(
  "submits %s without duplicating personal or restricted fields",
  async (formId) => {
    await render();
    await selectBeneficiary();
    await selectOfficialForm(formId);
    setValue(
      container.querySelector(`#${formId}-referral`) as HTMLInputElement,
      "Indicação sintética",
    );

    const form = container.querySelector(
      '[aria-labelledby="official-form-heading"] form',
    ) as HTMLFormElement;
    await act(async () =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/units/${unitId}/requests`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          beneficiaryId,
          formId,
          formVersion: 1,
          referral: "Indicação sintética",
        }),
      }),
    );
    expect(container.textContent).toContain("Protocolo provisório:");
  },
);

it("does not submit F08 without an equipment selection", async () => {
  await render();
  await selectBeneficiary();
  await selectOfficialForm("F08");
  const form = container.querySelector(
    '[aria-labelledby="official-form-heading"] form',
  ) as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock).not.toHaveBeenCalledWith(
    `/api/units/${unitId}/requests`,
    expect.anything(),
  );
  expect(container.textContent).toContain("Informe o equipamento solicitado.");
});

it("shows the backend authorization denial without claiming a protocol", async () => {
  await render();
  await selectBeneficiary();
  await selectOfficialForm("F01");
  fetchMock.mockResolvedValueOnce(
    Response.json({ ok: false }, { status: 403 }),
  );

  const form = container.querySelector(
    '[aria-labelledby="official-form-heading"] form',
  ) as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );

  expect(container.textContent).toContain("Envio não autorizado");
  expect(container.textContent).not.toContain("Protocolo provisório:");
});

it.each([
  {
    status: 503,
    payload: { ok: false },
  },
  {
    status: 201,
    payload: {
      ok: true,
      requestId: "not-a-request-id",
      protocolCode: "REQ-DDDDDDDDDDDD4DDD8DDDDDDDDDDDDDDD",
      protocolCodeStatus: "provisional",
    },
  },
])(
  "does not claim a protocol for an invalid response ($status)",
  async ({ status, payload }) => {
    await render();
    await selectBeneficiary();
    await selectOfficialForm("F01");
    fetchMock.mockResolvedValueOnce(Response.json(payload, { status }));

    const form = container.querySelector(
      '[aria-labelledby="official-form-heading"] form',
    ) as HTMLFormElement;
    await act(async () =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );

    expect(container.textContent).not.toContain("Protocolo provisório:");
  },
);

it.each(["F02", "F03", "F04", "F05", "F06", "F07"])(
  "does not render editable central or restricted fields for %s",
  async (formId) => {
    await render();
    await selectBeneficiary();
    await selectOfficialForm(formId);

    const definition = receptionFormDefinitions.find(
      (form) => form.id === formId,
    );
    expect(definition).toBeDefined();
    for (const field of definition?.fields ?? []) {
      if (
        field.id === "referral" ||
        field.id === "equipmentRequested" ||
        field.id === "fullName"
      )
        continue;
      expect(container.querySelector(`#${formId}-${field.id}`)).toBeNull();
    }
    expect(container.textContent).toContain(
      "alteração não disponível neste fluxo",
    );
  },
);
