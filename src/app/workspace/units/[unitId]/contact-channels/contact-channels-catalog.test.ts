// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const component = Object.values(
  import.meta.glob("./contact-channels-catalog.tsx", { eager: true }),
)[0] as typeof import("./contact-channels-catalog") | undefined;
const ContactChannelsCatalog =
  component?.ContactChannelsCatalog ?? (() => null);

const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const channelId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
let root: Root;
let container: HTMLDivElement;

function payload(overrides: Record<string, unknown> = {}) {
  return {
    ok: true,
    canRead: true,
    canManage: false,
    items: [
      {
        id: channelId,
        name: "Telefone institucional",
        status: "active",
        version: 1,
      },
      {
        id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        name: "Canal inativo",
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

it("fails closed for loading errors and malformed payloads", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ items: [{ name: "inventado" }] })),
  );
  await act(async () =>
    root.render(createElement(ContactChannelsCatalog, { unitId })),
  );
  expect(container.textContent).toContain(
    "Não foi possível carregar os canais",
  );
  expect(container.textContent).not.toContain("inventado");
});

it("shows only active channels to read-only access and explains the limited purpose", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ items: [payload().items[0]] })),
  );
  await act(async () =>
    root.render(createElement(ContactChannelsCatalog, { unitId })),
  );
  expect(container.textContent).toContain("Telefone institucional");
  expect(container.textContent).not.toContain("Canal inativo");
  expect(container.textContent).toContain("disponíveis");
  expect(container.textContent).toContain("preferências");
  expect(container.textContent).toContain("consentimento");
  expect(container.textContent).toContain("envia mensagens");
  expect(container.querySelector('[aria-label="Cadastrar canal"]')).toBeNull();
});

it("shows management controls only with explicit permission and keeps inactive items separate", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ canManage: true })),
  );
  await act(async () =>
    root.render(createElement(ContactChannelsCatalog, { unitId })),
  );
  expect(
    container.querySelector('[aria-label="Cadastrar canal"]'),
  ).not.toBeNull();
  expect(container.textContent).toContain("Canais ativos");
  expect(container.textContent).toContain("Canais inativos");
  expect(
    container.querySelector(
      '[aria-label="Editar canal Telefone institucional"]',
    ),
  ).not.toBeNull();
});

it("requires an explicit status at creation and sends only catalog fields", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json(payload({ canManage: true, items: [] })),
    )
    .mockResolvedValueOnce(
      Response.json({ ok: true, id: channelId }, { status: 201 }),
    )
    .mockResolvedValueOnce(Response.json(payload({ canManage: true })));
  await act(async () =>
    root.render(createElement(ContactChannelsCatalog, { unitId })),
  );
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Cadastrar canal"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  const status = form?.querySelector<HTMLSelectElement>(
    'select[name="status"]',
  );
  if (!form || !name || !status) throw new Error("Formulário não encontrado");
  expect(status.value).toBe("");
  expect(
    form.querySelector("button[type=submit]")?.hasAttribute("disabled"),
  ).toBe(true);
  setValue(name, " E-mail institucional ");
  setValue(status, "active");
  await act(async () => form.requestSubmit());
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    `/api/units/${unitId}/contact-channels`,
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ name: "E-mail institucional", status: "active" }),
    }),
  );
});

it("validates edit values and never offers reactivation", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(payload({ canManage: true })),
  );
  await act(async () =>
    root.render(createElement(ContactChannelsCatalog, { unitId })),
  );
  const edit = container.querySelector<HTMLButtonElement>(
    '[aria-label="Editar canal Telefone institucional"]',
  );
  if (!edit) throw new Error("Botão de edição não encontrado");
  await act(async () => edit.click());
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar canal"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="editName"]');
  const status = form?.querySelector<HTMLSelectElement>(
    'select[name="editStatus"]',
  );
  if (!form || !name || !status)
    throw new Error("Formulário de edição não encontrado");
  expect([...status.options].map((option) => option.value)).toEqual([
    "active",
    "inactive",
  ]);
  setValue(name, "   ");
  expect(
    form.querySelector("button[type=submit]")?.hasAttribute("disabled"),
  ).toBe(true);
});

it("refreshes authoritative rows after a stale-version 409", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json(payload({ canManage: true })))
    .mockResolvedValueOnce(Response.json({ ok: false }, { status: 409 }))
    .mockResolvedValueOnce(
      Response.json(
        payload({
          canManage: true,
          items: [
            {
              id: channelId,
              name: "Nome atualizado",
              status: "active",
              version: 2,
            },
          ],
        }),
      ),
    );
  await act(async () =>
    root.render(createElement(ContactChannelsCatalog, { unitId })),
  );
  const edit = container.querySelector<HTMLButtonElement>(
    '[aria-label="Editar canal Telefone institucional"]',
  );
  if (!edit) throw new Error("Botão de edição não encontrado");
  await act(async () => edit.click());
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar canal"]',
  );
  if (!form) throw new Error("Formulário de edição não encontrado");
  await act(async () => form.requestSubmit());
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    `/api/units/${unitId}/contact-channels/${channelId}`,
    expect.objectContaining({ method: "PATCH" }),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    3,
    `/api/units/${unitId}/contact-channels`,
    expect.objectContaining({ method: "GET" }),
  );
  expect(container.textContent).toContain("Nome atualizado");
});
