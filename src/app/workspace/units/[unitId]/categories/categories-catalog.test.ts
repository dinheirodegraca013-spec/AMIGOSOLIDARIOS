// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const component = Object.values(
  import.meta.glob("./categories-catalog.tsx", { eager: true }),
)[0] as typeof import("./categories-catalog") | undefined;
const CategoriesCatalog = component?.CategoriesCatalog ?? (() => null);
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const categoryId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
let root: Root;
let container: HTMLDivElement;

function payload(overrides: Record<string, unknown> = {}) {
  return {
    ok: true,
    canRead: true,
    canManage: false,
    items: [
      { id: categoryId, name: "Categoria ativa", status: "active", version: 1 },
      {
        id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        name: "Categoria inativa",
        status: "inactive",
        version: 2,
      },
    ],
    ...overrides,
  };
}

function setValue(
  element: HTMLInputElement | HTMLSelectElement,
  value: string,
) {
  act(() => {
    const prototype =
      element instanceof HTMLInputElement
        ? HTMLInputElement.prototype
        : HTMLSelectElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(
      element,
      value,
    );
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

it("fails closed for unauthorized, failed, or malformed responses", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ items: [{ name: "Não autorizado" }] })),
  );
  await act(async () =>
    root.render(createElement(CategoriesCatalog, { unitId })),
  );
  expect(container.textContent).toContain("Não foi possível carregar");
  expect(container.textContent).not.toContain("Não autorizado");
});

it("proposes active-only read and keeps management controls hidden", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ items: [payload().items[0]] })),
  );
  await act(async () =>
    root.render(createElement(CategoriesCatalog, { unitId })),
  );
  expect(container.textContent).toContain("Categoria ativa");
  expect(container.textContent).not.toContain("Categoria inativa");
  expect(container.textContent).toContain("rascunho local");
  expect(container.querySelector('[aria-label="Criar categoria"]')).toBeNull();
});

it("shows inactive items only to manage and blocks reactivation", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ canManage: true })),
  );
  await act(async () =>
    root.render(createElement(CategoriesCatalog, { unitId })),
  );
  expect(container.textContent).toContain("Categorias inativas");
  expect(
    container.querySelector('[aria-label="Criar categoria"]'),
  ).not.toBeNull();
  const edit = container.querySelector<HTMLButtonElement>(
    '[aria-label="Editar categoria Categoria inativa"]',
  );
  if (!edit) throw new Error("Botão de edição não encontrado");
  await act(async () => edit.click());
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar categoria"]',
  );
  const status = form?.querySelector<HTMLSelectElement>(
    'select[name="editStatus"]',
  );
  if (!form || !status) throw new Error("Formulário de edição não encontrado");
  expect(status.disabled).toBe(true);
  expect(status.value).toBe("inactive");
});

it("hides the prior unit and clears editing while the next unit is loading", async () => {
  let resolveNext: ((response: Response) => void) | undefined;
  const nextUnitId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json(payload({ canManage: true })))
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveNext = resolve;
        }),
    );

  await act(async () =>
    root.render(createElement(CategoriesCatalog, { unitId })),
  );
  const edit = container.querySelector<HTMLButtonElement>(
    '[aria-label="Editar categoria Categoria ativa"]',
  );
  if (!edit) throw new Error("Botão de edição não encontrado");
  await act(async () => edit.click());
  expect(
    container.querySelector('[aria-label="Editar categoria"]'),
  ).not.toBeNull();

  await act(async () =>
    root.render(createElement(CategoriesCatalog, { unitId: nextUnitId })),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    `/api/units/${nextUnitId}/categories`,
    expect.objectContaining({ method: "GET" }),
  );
  expect(container.textContent).toContain("Carregando categorias");
  expect(container.textContent).not.toContain("Categoria ativa");
  expect(container.querySelector('[aria-label="Editar categoria"]')).toBeNull();

  await act(async () => {
    resolveNext?.(
      Response.json(
        payload({
          canManage: false,
          items: [
            {
              id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
              name: "Categoria da nova unidade",
              status: "active",
              version: 1,
            },
          ],
        }),
      ),
    );
  });
  expect(container.textContent).toContain("Categoria da nova unidade");
  expect(container.textContent).not.toContain("Categoria ativa");
});

it("submits only name/status and refreshes after a version conflict", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json(payload({ canManage: true, items: [] })),
    )
    .mockResolvedValueOnce(
      Response.json({ ok: false, conflict: true }, { status: 409 }),
    )
    .mockResolvedValueOnce(
      Response.json(payload({ canManage: true, items: [payload().items[0]] })),
    );
  await act(async () =>
    root.render(createElement(CategoriesCatalog, { unitId })),
  );
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Criar categoria"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  const status = form?.querySelector<HTMLSelectElement>(
    'select[name="status"]',
  );
  if (!form || !name || !status) throw new Error("Formulário não encontrado");
  setValue(name, " Categoria nova ");
  setValue(status, "active");
  await act(async () => form.requestSubmit());
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    `/api/units/${unitId}/categories`,
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ name: "Categoria nova", status: "active" }),
    }),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    3,
    `/api/units/${unitId}/categories`,
    expect.objectContaining({ method: "GET" }),
  );
  expect(container.textContent).toContain("Categoria ativa");
  expect(container.textContent).toContain("O catálogo mudou");
  expect(container.textContent).not.toContain("Categoria cadastrada.");
});
