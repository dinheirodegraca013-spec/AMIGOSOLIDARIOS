// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const component = Object.values(
  import.meta.glob("./departments-catalog.tsx", { eager: true }),
)[0] as typeof import("./departments-catalog") | undefined;
const DepartmentsCatalog = component?.DepartmentsCatalog ?? (() => null);
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const departmentId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
let root: Root;
let container: HTMLDivElement;

function payload(overrides: Record<string, unknown> = {}) {
  return {
    ok: true,
    canRead: true,
    canCreate: false,
    canUpdateMetadata: false,
    canUpdateStatus: false,
    items: [
      { id: departmentId, name: "Atendimento", status: "active", version: 1 },
    ],
    ...overrides,
  };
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

function setInputValue(input: HTMLInputElement, value: string) {
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

it("shows candidate notice and read-only catalog from the explicit read capability", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json(payload()));
  await act(async () =>
    root.render(createElement(DepartmentsCatalog, { unitId })),
  );
  expect(container.textContent).toContain(
    "candidato local, ainda não homologado",
  );
  expect(container.textContent).toContain("Atendimento");
  expect(container.querySelector('[aria-label="Criar setor"]')).toBeNull();
  expect(
    container.querySelector('[aria-label="Editar setor Atendimento"]'),
  ).toBeNull();
  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/departments`,
    expect.objectContaining({ cache: "no-store", redirect: "error" }),
  );
});

it("shows each management control only when its capability is explicitly true", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ canCreate: true, canUpdateMetadata: true })),
  );
  await act(async () =>
    root.render(createElement(DepartmentsCatalog, { unitId })),
  );
  expect(container.querySelector('[aria-label="Criar setor"]')).not.toBeNull();
  expect(
    container.querySelector('[aria-label="Editar setor Atendimento"]'),
  ).not.toBeNull();
  await act(async () =>
    container
      .querySelector<HTMLButtonElement>(
        '[aria-label="Editar setor Atendimento"]',
      )
      ?.click(),
  );
  expect(
    container.querySelector('[aria-label="Editar nome do setor"]'),
  ).not.toBeNull();
  expect(
    container.querySelector('[aria-label="Alterar situação do setor"]'),
  ).toBeNull();
});

it("updates metadata without sending status or requiring status capability", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json(payload({ canUpdateMetadata: true })))
    .mockResolvedValueOnce(
      Response.json({ ok: true, departmentId, version: 2 }),
    )
    .mockResolvedValueOnce(
      Response.json(
        payload({
          canUpdateMetadata: true,
          items: [
            {
              id: departmentId,
              name: "Acolhimento",
              status: "active",
              version: 2,
            },
          ],
        }),
      ),
    );
  await act(async () =>
    root.render(createElement(DepartmentsCatalog, { unitId })),
  );
  await act(async () =>
    container
      .querySelector<HTMLButtonElement>(
        '[aria-label="Editar setor Atendimento"]',
      )
      ?.click(),
  );
  const input = container.querySelector<HTMLInputElement>(
    'input[name="editName"]',
  );
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar nome do setor"]',
  );
  if (!input || !form) throw new Error("Metadata form not found");
  setInputValue(input, "Acolhimento");
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    `/api/units/${unitId}/departments/${departmentId}`,
    expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({ name: "Acolhimento", version: 1 }),
    }),
  );
  expect(container.textContent).toContain("Setor atualizado.");
});

it("reactivates a sector with only status and explains that ended assignments stay closed", async () => {
  const inactive = {
    id: departmentId,
    name: "Atendimento",
    status: "inactive",
    version: 4,
  };
  const active = { ...inactive, status: "active", version: 5 };
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json(payload({ canUpdateStatus: true, items: [inactive] })),
    )
    .mockResolvedValueOnce(
      Response.json({ ok: true, departmentId, version: 5 }),
    )
    .mockResolvedValueOnce(
      Response.json(payload({ canUpdateStatus: true, items: [active] })),
    );
  await act(async () =>
    root.render(createElement(DepartmentsCatalog, { unitId })),
  );
  await act(async () =>
    container
      .querySelector<HTMLButtonElement>(
        '[aria-label="Editar setor Atendimento"]',
      )
      ?.click(),
  );
  expect(container.textContent).toContain(
    "uma nova atribuição explícita será necessária",
  );
  const select = container.querySelector<HTMLSelectElement>(
    'select[name="status"]',
  );
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Alterar situação do setor"]',
  );
  if (!select || !form) throw new Error("Status form not found");
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLSelectElement.prototype,
      "value",
    )?.set;
    setter?.call(select, "active");
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    `/api/units/${unitId}/departments/${departmentId}`,
    expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({ status: "active", version: 4 }),
    }),
  );
  expect(container.textContent).toContain("Situação do setor atualizada.");
});

it("fails closed on malformed capabilities and API errors", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ canCreate: "true" })),
  );
  await act(async () =>
    root.render(createElement(DepartmentsCatalog, { unitId })),
  );
  expect(container.textContent).toContain("Nenhum dado foi exibido");
  expect(container.textContent).not.toContain("Atendimento");
  expect(container.querySelector('[aria-label="Criar setor"]')).toBeNull();
});

it.each([
  ["create-only", { canCreate: true }],
  [
    "metadata and status writes",
    { canCreate: true, canUpdateMetadata: true, canUpdateStatus: true },
  ],
])(
  "hides the list without read access for %s capabilities",
  async (_label, capabilities) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json(
        payload({
          canRead: false,
          ...capabilities,
        }),
      ),
    );
    await act(async () =>
      root.render(createElement(DepartmentsCatalog, { unitId })),
    );
    expect(container.textContent).toContain(
      "Lista de setores oculta por falta de permissão de leitura.",
    );
    expect(container.textContent).not.toContain("Atendimento");
    expect(container.textContent).not.toContain("Nenhum setor disponível.");
    expect(
      container.querySelector('[aria-label="Criar setor"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('[aria-label="Editar setor Atendimento"]'),
    ).toBeNull();
  },
);

it("reports an empty catalog only when read access is explicitly granted", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ items: [] })),
  );
  await act(async () =>
    root.render(createElement(DepartmentsCatalog, { unitId })),
  );
  expect(container.textContent).toContain("Nenhum setor disponível.");
  expect(container.textContent).not.toContain("oculta por falta");
});

it("creates a sector with only its name and reloads the authoritative catalog", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json(payload({ canCreate: true, items: [] })),
    )
    .mockResolvedValueOnce(
      Response.json({ ok: true, departmentId, version: 1 }, { status: 201 }),
    )
    .mockResolvedValueOnce(Response.json(payload({ canCreate: true })));
  await act(async () =>
    root.render(createElement(DepartmentsCatalog, { unitId })),
  );
  const input = container.querySelector<HTMLInputElement>('input[name="name"]');
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Criar setor"]',
  );
  if (!input || !form) throw new Error("Create form not found");
  setInputValue(input, "Atendimento");
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    `/api/units/${unitId}/departments`,
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ name: "Atendimento" }),
    }),
  );
  expect(container.textContent).toContain("Setor cadastrado.");
  expect(container.textContent).toContain("Atendimento");
});
