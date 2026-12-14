// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, type Mock, vi } from "vitest";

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
