// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const component = Object.values(
  import.meta.glob("./services-catalog.tsx", { eager: true }),
)[0] as typeof import("./services-catalog") | undefined;
const ServicesCatalog = component?.ServicesCatalog ?? (() => null);

const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const activeId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const inactiveId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
let root: Root;
let container: HTMLDivElement;

function payload(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    ok: true,
    canRead: true,
    canManage: false,
    services: [
      {
        id: activeId,
        name: "Atendimento social",
        status: "active",
        version: 1,
      },
      {
        id: inactiveId,
        name: "Serviço encerrado",
        status: "inactive",
        version: 2,
      },
    ],
    ...overrides,
  };
}

function setFieldValue(
  element: HTMLInputElement | HTMLSelectElement,
  value: string,
) {
  act(() => {
    const prototype =
      element instanceof HTMLInputElement
        ? HTMLInputElement.prototype
        : HTMLSelectElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
    setter?.call(element, value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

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

it("lists active services only for a read-only capability", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json(payload()));
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  expect(container.textContent).toContain("Atendimento social");
  expect(container.textContent).not.toContain("Serviço encerrado");
  expect(
    container.querySelector('[aria-label="Cadastrar serviço"]'),
  ).toBeNull();
  expect(
    container.querySelector('[aria-label="Editar serviço Atendimento social"]'),
  ).toBeNull();
  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/services`,
    expect.objectContaining({ cache: "no-store", redirect: "error" }),
  );
});

it("shows management controls only when canManage is true", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ canManage: true })),
  );
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  expect(
    container.querySelector('[aria-label="Cadastrar serviço"]'),
  ).not.toBeNull();
  expect(
    container.querySelector('[aria-label="Editar serviço Atendimento social"]'),
  ).not.toBeNull();
  expect(container.textContent).toContain("Serviço encerrado");
});

it("allows renaming an inactive service without offering reactivation", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ canManage: true })),
  );
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  const button = container.querySelector<HTMLButtonElement>(
    '[aria-label="Editar serviço Serviço encerrado"]',
  );
  if (!button) throw new Error("Inactive service edit button not found");
  await act(async () => button.click());

  const nameInput = container.querySelector<HTMLInputElement>(
    'input[name="editName"]',
  );
  const statusSelect = container.querySelector<HTMLSelectElement>(
    'select[name="editStatus"]',
  );
  if (!nameInput || !statusSelect) throw new Error("Edit form not found");
  expect(nameInput.disabled).toBe(false);
  expect(statusSelect.disabled).toBe(true);
  expect(statusSelect.querySelector('option[value="active"]')).toBeNull();
  expect(statusSelect.value).toBe("inactive");
});

it("loads service departments and exposes no association writes without its own capability", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json(payload({ canManage: true })))
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canRead: true,
        canManage: true,
        canManageDepartments: false,
        departments: [{ id: inactiveId, name: "Recepção" }],
        associations: [
          {
            id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
            department_id: inactiveId,
            assigned_at: "2026-12-13T00:00:00Z",
            version: 1,
          },
        ],
      }),
    );
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  const button = container.querySelector<HTMLButtonElement>(
    'button[type="button"]:not([aria-label])',
  );
  if (!button) throw new Error("Association panel button not found");
  await act(async () => button.click());
  expect(fetchMock.mock.calls[1][0]).toBe(
    `/api/units/${unitId}/services/${activeId}/departments`,
  );
  expect(container.textContent).toContain("Recepção");
  expect(container.querySelector('[aria-label="Associar setor"]')).toBeNull();
  expect(container.textContent).not.toContain("Encerrar");
});

it("ignores a late department response after another service panel is selected", async () => {
  const departmentForActive = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
  const departmentForInactive = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
  const pending: Array<(response: Response) => void> = [];
  vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
    if (String(input) === `/api/units/${unitId}/services`)
      return Promise.resolve(Response.json(payload({ canManage: true })));
    return new Promise((resolve) => pending.push(resolve));
  });
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  const serviceRows = [...container.querySelectorAll("li")];
  const activeButton = [
    ...(serviceRows[0]?.querySelectorAll("button") ?? []),
  ].find((button) => button.textContent === "Setores associados");
  const inactiveButton = [
    ...(serviceRows[1]?.querySelectorAll("button") ?? []),
  ].find((button) => button.textContent === "Setores associados");
  if (!activeButton || !inactiveButton)
    throw new Error("Service association controls not found");
  await act(async () => activeButton.click());
  await act(async () => inactiveButton.click());
  expect(pending).toHaveLength(2);

  await act(async () =>
    pending[1]?.(
      Response.json({
        ok: true,
        canManageDepartments: false,
        departments: [{ id: departmentForInactive, name: "Recepção" }],
        associations: [],
      }),
    ),
  );
  await act(async () =>
    pending[0]?.(
      Response.json({
        ok: true,
        canManageDepartments: false,
        departments: [{ id: departmentForActive, name: "Orientação" }],
        associations: [],
      }),
    ),
  );

  expect(container.textContent).toContain("Serviço encerrado");
  expect(container.textContent).toContain("Recepção");
  expect(container.textContent).not.toContain("Orientação");
});

it("requires the association API to confirm its ID before reporting success", async () => {
  const departmentId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json(payload({ canManage: true })))
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canManageDepartments: true,
        departments: [{ id: departmentId, name: "Recepção" }],
        associations: [],
      }),
    )
    .mockResolvedValueOnce(Response.json({ ok: true }, { status: 201 }));
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  const openPanel = Array.from(
    container.querySelectorAll<HTMLButtonElement>("button"),
  ).find((button) => button.textContent === "Setores associados");
  if (!openPanel) throw new Error("Association panel button not found");
  await act(async () => openPanel.click());

  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Associar setor"]',
  );
  const select = form?.querySelector<HTMLSelectElement>("select");
  if (!form || !select) throw new Error("Association form not found");
  setFieldValue(select, departmentId);
  await act(async () => form.requestSubmit());

  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(fetchMock.mock.calls[2][0]).toBe(
    `/api/units/${unitId}/services/${activeId}/departments`,
  );
  expect(fetchMock.mock.calls[2][1]).toMatchObject({
    method: "POST",
    body: JSON.stringify({ departmentId }),
  });
  expect(container.textContent).toContain(
    "Não foi possível registrar a associação.",
  );
  expect(container.textContent).not.toContain("Associação registrada.");
});

it.each([
  ["POST", 401],
  ["POST", 403],
  ["PATCH", 401],
  ["PATCH", 403],
] as const)(
  "clears stale association data and controls when %s returns %i",
  async (method, status) => {
    const associationId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
    const destinationDepartmentId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input, init) => {
        const url = String(input);
        if (url === `/api/units/${unitId}/services`)
          return Response.json(payload({ canManage: true }));
        if (url.endsWith(`/services/${activeId}/departments`)) {
          if ((init?.method ?? "GET") === "GET")
            return Response.json({
              ok: true,
              canManageDepartments: true,
              departments: [
                { id: inactiveId, name: "Recepção" },
                { id: destinationDepartmentId, name: "Orientação" },
              ],
              associations: [
                {
                  id: associationId,
                  department_id: inactiveId,
                  assigned_at: "2026-12-13T00:00:00Z",
                  version: 1,
                },
              ],
            });
          return new Response(JSON.stringify({ ok: false }), { status });
        }
        if (url.endsWith(`/services/${activeId}/departments/${associationId}`))
          return new Response(JSON.stringify({ ok: false }), { status });
        return new Response(JSON.stringify({ ok: false }), { status: 404 });
      });
    await act(async () =>
      root.render(createElement(ServicesCatalog, { unitId })),
    );
    const openPanel = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((button) => button.textContent === "Setores associados");
    if (!openPanel) throw new Error("Association panel button not found");
    await act(async () => openPanel.click());
    expect(container.textContent).toContain("Recepção");

    if (method === "POST") {
      const form = container.querySelector<HTMLFormElement>(
        '[aria-label="Associar setor"]',
      );
      const select = form?.querySelector<HTMLSelectElement>("select");
      if (!form || !select) throw new Error("Association form not found");
      setFieldValue(select, destinationDepartmentId);
      await act(async () => form.requestSubmit());
    } else {
      const endButton = Array.from(
        container.querySelectorAll<HTMLButtonElement>("button"),
      ).find((button) => button.textContent === "Encerrar");
      if (!endButton) throw new Error("End association button not found");
      await act(async () => endButton.click());
    }

    expect(fetchMock).toHaveBeenCalled();
    expect(container.textContent).not.toContain("Recepção");
    expect(container.querySelector('[aria-label="Associar setor"]')).toBeNull();
    expect(
      [...container.querySelectorAll("button")].some(
        (button) => button.textContent === "Encerrar",
      ),
    ).toBe(false);
    expect(container.textContent).toContain("Acesso não autorizado");
  },
);

it("requires an explicit status when creating a service and confirms the returned ID", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json(payload({ canManage: true, services: [] })),
    )
    .mockResolvedValueOnce(Response.json({ ok: true, serviceId: activeId }))
    .mockResolvedValueOnce(
      Response.json(
        payload({
          canManage: true,
          services: [
            {
              id: activeId,
              name: "Atendimento social",
              status: "active",
              version: 1,
            },
          ],
        }),
      ),
    );
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  const nameInput =
    container.querySelector<HTMLInputElement>('input[name="name"]');
  const statusInput = container.querySelector<HTMLSelectElement>(
    'select[name="status"]',
  );
  if (!nameInput || !statusInput) throw new Error("Create form not found");
  expect(statusInput.value).toBe("");
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(nameInput, "Atendimento social");
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    nameInput.dispatchEvent(new Event("change", { bubbles: true }));
  });
  act(() => {
    statusInput.value = "active";
    statusInput.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Cadastrar serviço"]',
  );
  if (!form) throw new Error("Create form not found");
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(fetchMock.mock.calls[1][1]).toMatchObject({
    method: "POST",
    body: JSON.stringify({ name: "Atendimento social", status: "active" }),
  });
  expect(container.textContent).toContain("Serviço cadastrado.");
});

it("does not expose service data or a success message on authorization failure", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify({ ok: false }), { status: 403 }),
  );
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  expect(container.textContent).not.toContain("Atendimento social");
  expect(container.textContent).toContain("acesso não está liberado");
});

it("sends the current version during edits for optimistic concurrency control", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json(payload({ canManage: true })))
    .mockResolvedValueOnce(Response.json({ ok: true, serviceId: activeId }))
    .mockResolvedValueOnce(
      Response.json(
        payload({
          canManage: true,
          services: [
            {
              id: activeId,
              name: "Atendimento atualizado",
              status: "active",
              version: 2,
            },
          ],
        }),
      ),
    );
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  const button = container.querySelector<HTMLButtonElement>(
    `[aria-label="Editar serviço Atendimento social"]`,
  );
  if (!button) throw new Error("Edit button not found");
  await act(async () => button.click());
  const nameInput = container.querySelector<HTMLInputElement>(
    'input[name="editName"]',
  );
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar serviço"]',
  );
  if (!nameInput || !form) throw new Error("Edit form not found");
  setFieldValue(nameInput, "Atendimento atualizado");
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock.mock.calls[1][1]).toMatchObject({
    method: "PATCH",
    body: JSON.stringify({
      name: "Atendimento atualizado",
      status: "active",
      version: 1,
    }),
  });
  expect(container.textContent).toContain("Serviço atualizado.");
});

it("reloads after a version conflict without reporting success", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json(payload({ canManage: true })))
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: false }), { status: 409 }),
    )
    .mockResolvedValueOnce(
      Response.json(
        payload({
          canManage: true,
          services: [
            {
              id: activeId,
              name: "Alterado por outro operador",
              status: "active",
              version: 2,
            },
          ],
        }),
      ),
    );
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId })),
  );
  const button = container.querySelector<HTMLButtonElement>(
    `[aria-label="Editar serviço Atendimento social"]`,
  );
  if (!button) throw new Error("Edit button not found");
  await act(async () => button.click());
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar serviço"]',
  );
  if (!form) throw new Error("Edit form not found");
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(container.textContent).toContain("Alterado por outro operador");
  expect(container.textContent).toContain("O catálogo mudou.");
  expect(container.textContent).not.toContain("Serviço atualizado.");
});

it("does not request an invalid unit identifier", async () => {
  const fetchMock = vi.spyOn(globalThis, "fetch");
  await act(async () =>
    root.render(createElement(ServicesCatalog, { unitId: "invalid" })),
  );
  expect(fetchMock).not.toHaveBeenCalled();
  expect(container.textContent).toContain("acesso não está liberado");
});
