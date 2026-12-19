// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const component = Object.values(
  import.meta.glob("./units-list.tsx", { eager: true }),
)[0] as typeof import("./units-list") | undefined;
const UnitsList = component?.UnitsList ?? (() => null);

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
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

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("renders returned unit metadata after a successful response", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      ok: true,
      units: [
        { id: "u1", name: "Unidade Centro", code: null, status: "active" },
      ],
    }),
  );
  await act(async () => root.render(createElement(UnitsList)));
  expect(container.textContent).toContain("Unidade Centro");
  expect(container.textContent).toContain("active");
  expect(container.querySelector('[aria-label="Criar unidade"]')).toBeNull();
});

it("links active units to their service catalog and hides the link for inactive units", async () => {
  const activeId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const inactiveId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      ok: true,
      units: [
        { id: activeId, name: "Ativa", code: null, status: "active" },
        { id: inactiveId, name: "Inativa", code: null, status: "inactive" },
      ],
    }),
  );
  await act(async () => root.render(createElement(UnitsList)));
  expect(
    container.querySelector(`a[href="/workspace/units/${activeId}/services"]`),
  ).not.toBeNull();
  expect(
    container.querySelector(
      `a[href="/workspace/units/${inactiveId}/services"]`,
    ),
  ).toBeNull();
});

it("links active units to the contact-channel catalog only", async () => {
  const activeId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const inactiveId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      ok: true,
      units: [
        { id: activeId, name: "Ativa", code: null, status: "active" },
        { id: inactiveId, name: "Inativa", code: null, status: "inactive" },
      ],
    }),
  );
  await act(async () => root.render(createElement(UnitsList)));
  expect(
    container.querySelector(
      `a[href="/workspace/units/${activeId}/contact-channels"]`,
    ),
  ).not.toBeNull();
  expect(
    container.querySelector(
      `a[href="/workspace/units/${inactiveId}/contact-channels"]`,
    ),
  ).toBeNull();
});

it("links active units to categories and hides the link for inactive units", async () => {
  const activeId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const inactiveId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      ok: true,
      units: [
        { id: activeId, name: "Ativa", code: null, status: "active" },
        { id: inactiveId, name: "Inativa", code: null, status: "inactive" },
      ],
    }),
  );
  await act(async () => root.render(createElement(UnitsList)));
  expect(
    container.querySelector(
      `a[href="/workspace/units/${activeId}/categories"]`,
    ),
  ).not.toBeNull();
  expect(
    container.querySelector(
      `a[href="/workspace/units/${inactiveId}/categories"]`,
    ),
  ).toBeNull();
});

it("links active units to sectors and queue, hiding both for inactive units", async () => {
  const activeId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const inactiveId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      ok: true,
      units: [
        { id: activeId, name: "Ativa", code: null, status: "active" },
        { id: inactiveId, name: "Inativa", code: null, status: "inactive" },
      ],
    }),
  );
  await act(async () => root.render(createElement(UnitsList)));
  expect(
    container.querySelector(`a[href="/workspace/units/${activeId}/queue"]`),
  ).not.toBeNull();
  expect(
    container.querySelector(`a[href="/workspace/units/${inactiveId}/queue"]`),
  ).toBeNull();
  expect(
    container.querySelector(
      `a[href="/workspace/units/${activeId}/departments"]`,
    ),
  ).not.toBeNull();
  expect(
    container.querySelector(
      `a[href="/workspace/units/${inactiveId}/departments"]`,
    ),
  ).toBeNull();
});

it("shows edit controls only when the server explicitly grants update access", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      ok: true,
      canUpdate: true,
      units: [
        { id: "u1", name: "Unidade Centro", code: "CENTRO", status: "active" },
      ],
    }),
  );
  await act(async () => root.render(createElement(UnitsList)));
  expect(
    container.querySelector('[aria-label="Editar unidade Unidade Centro"]'),
  ).not.toBeNull();
  expect(container.querySelector('select[name="status"]')).toBeNull();
});

it("allows name and code edits without exposing or sending status without status capability", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canUpdate: true,
        units: [{ id: "u1", name: "Centro", code: "CENTRO", status: "active" }],
      }),
    )
    .mockResolvedValueOnce(Response.json({ ok: true, unitId: "u1" }))
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canUpdate: true,
        units: [
          { id: "u1", name: "Centro Novo", code: "CENTRO", status: "active" },
        ],
      }),
    );
  await act(async () => root.render(createElement(UnitsList)));
  const editButton = container.querySelector<HTMLButtonElement>(
    '[aria-label="Editar unidade Centro"]',
  );
  if (!editButton) throw new Error("Edit button not found");
  await act(async () => editButton.click());
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar unidade"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  if (!form || !name) throw new Error("Edit form not found");
  expect(form.querySelector('select[name="status"]')).toBeNull();
  setInputValue(name, "Centro Novo");
  await act(async () => form.requestSubmit());
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    "/api/units/u1",
    expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({ name: "Centro Novo", code: "CENTRO" }),
    }),
  );
});

it.each([
  { ok: true, units: [] },
  { ok: true, canUpdate: false, units: [] },
  { ok: true, canUpdate: "true", units: [] },
])(
  "fails closed for update controls when canUpdate is absent or invalid",
  async (body) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
    await act(async () => root.render(createElement(UnitsList)));
    expect(
      container.querySelector('[aria-label^="Editar unidade"]'),
    ).toBeNull();
  },
);

it("updates a unit and reloads the authoritative list", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canUpdate: true,
        canUpdateStatus: true,
        units: [{ id: "u1", name: "Centro", code: "CENTRO", status: "active" }],
      }),
    )
    .mockResolvedValueOnce(Response.json({ ok: true, unitId: "u1" }))
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canUpdate: true,
        canUpdateStatus: true,
        units: [
          { id: "u1", name: "Centro Novo", code: null, status: "inactive" },
        ],
      }),
    );
  await act(async () => root.render(createElement(UnitsList)));
  const editButton = container.querySelector<HTMLButtonElement>(
    '[aria-label="Editar unidade Centro"]',
  );
  if (!editButton) throw new Error("Edit button not found");
  await act(async () => editButton.click());
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar unidade"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  const code = form?.querySelector<HTMLInputElement>('input[name="code"]');
  const status = form?.querySelector<HTMLSelectElement>(
    'select[name="status"]',
  );
  if (!form || !name || !code || !status)
    throw new Error("Edit form not found");
  setInputValue(name, "Centro Novo");
  setInputValue(code, "   ");
  act(() => {
    status.value = "inactive";
    status.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await act(async () => form.requestSubmit());
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    "/api/units/u1",
    expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({
        name: "Centro Novo",
        code: null,
        status: "inactive",
      }),
    }),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    3,
    "/api/units",
    expect.objectContaining({ method: "GET" }),
  );
  expect(container.textContent).toContain("Centro Novo");
  expect(container.textContent).toContain("Unidade atualizada.");
});

it("keeps edit values after a duplicate code response", async () => {
  vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canUpdate: true,
        units: [{ id: "u1", name: "Centro", code: "CENTRO", status: "active" }],
      }),
    )
    .mockResolvedValueOnce(Response.json({ ok: false }, { status: 409 }));
  await act(async () => root.render(createElement(UnitsList)));
  const editButton = container.querySelector<HTMLButtonElement>(
    '[aria-label="Editar unidade Centro"]',
  );
  if (!editButton) throw new Error("Edit button not found");
  await act(async () => editButton.click());
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Editar unidade"]',
  );
  const code = form?.querySelector<HTMLInputElement>('input[name="code"]');
  if (!form || !code) throw new Error("Edit form not found");
  setInputValue(code, "DUPLICADO");
  await act(async () => form.requestSubmit());
  expect(container.textContent).toContain("Esse código já está em uso.");
  expect(code.value).toBe("DUPLICADO");
  expect(container.textContent).not.toContain("Unidade atualizada.");
});

it("hides the unit list when a response contains an unknown state", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      ok: true,
      units: [
        {
          id: "u1",
          name: "Unidade Centro",
          code: null,
          status: "archived",
        },
      ],
    }),
  );
  await act(async () => root.render(createElement(UnitsList)));

  expect(container.textContent).toContain(
    "Não foi possível carregar as unidades",
  );
  expect(container.textContent).not.toContain("Unidade Centro");
});

it("shows the creation form only when the server explicitly grants it", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ ok: true, canCreate: true, units: [] }),
  );
  await act(async () => root.render(createElement(UnitsList)));
  expect(
    container.querySelector('[aria-label="Criar unidade"]'),
  ).not.toBeNull();
});

it.each([
  { ok: true, units: [] },
  { ok: true, canCreate: false, units: [] },
  { ok: true, canCreate: "true", units: [] },
])(
  "fails closed when creation permission is absent or invalid",
  async (body) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
    await act(async () => root.render(createElement(UnitsList)));
    expect(container.querySelector('[aria-label="Criar unidade"]')).toBeNull();
  },
);

it("creates a unit, verifies the response, and reloads the authoritative list", async () => {
  const unitId = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({ ok: true, canCreate: true, units: [] }),
    )
    .mockResolvedValueOnce(Response.json({ ok: true, unitId }, { status: 201 }))
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canCreate: true,
        units: [
          {
            id: unitId,
            name: "Unidade Centro",
            code: "CENTRO",
            status: "active",
          },
        ],
      }),
    );

  await act(async () => root.render(createElement(UnitsList)));
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Criar unidade"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  const code = form?.querySelector<HTMLInputElement>('input[name="code"]');
  if (!form || !name || !code) throw new Error("Unit form not found");
  setInputValue(name, " Unidade Centro ");
  setInputValue(code, " CENTRO ");
  await act(async () => form.requestSubmit());

  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    "/api/units",
    expect.objectContaining({
      method: "POST",
      credentials: "same-origin",
      mode: "same-origin",
      cache: "no-store",
      redirect: "error",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Unidade Centro", code: "CENTRO" }),
    }),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    3,
    "/api/units",
    expect.objectContaining({ method: "GET", credentials: "same-origin" }),
  );
  expect(container.textContent).toContain("Unidade Centro");
  expect(container.textContent).toContain("Unidade cadastrada.");
  expect(
    [...container.querySelectorAll('[role="status"]')].filter(
      (status) => status.textContent === "Unidade cadastrada.",
    ),
  ).toHaveLength(1);
});

it("does not claim success or leave unit data visible after authorization fails", async () => {
  vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canCreate: true,
        units: [
          { id: "u1", name: "Unidade Centro", code: null, status: "active" },
        ],
      }),
    )
    .mockResolvedValueOnce(Response.json({ ok: false }, { status: 403 }));

  await act(async () => root.render(createElement(UnitsList)));
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Criar unidade"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  if (!form || !name) throw new Error("Unit form not found");
  setInputValue(name, "Unidade Nova");
  await act(async () => form.requestSubmit());

  expect(container.textContent).toContain(
    "Não foi possível carregar as unidades",
  );
  expect(container.textContent).not.toContain("Unidade Centro");
  expect(container.textContent).not.toContain("Unidade cadastrada.");
});

it("reports duplicate codes without clearing the form or showing success", async () => {
  vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({ ok: true, canCreate: true, units: [] }),
    )
    .mockResolvedValueOnce(Response.json({ ok: false }, { status: 409 }));

  await act(async () => root.render(createElement(UnitsList)));
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Criar unidade"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  const code = form?.querySelector<HTMLInputElement>('input[name="code"]');
  if (!form || !name || !code) throw new Error("Unit form not found");
  setInputValue(name, "Unidade Centro");
  setInputValue(code, "CENTRO");
  await act(async () => form.requestSubmit());

  expect(container.textContent).toContain("Esse código já está em uso.");
  expect(container.textContent).not.toContain("Unidade cadastrada.");
  expect(name.value).toBe("Unidade Centro");
  expect(code.value).toBe("CENTRO");
});

it("does not show success for a malformed creation response", async () => {
  vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({ ok: true, canCreate: true, units: [] }),
    )
    .mockResolvedValueOnce(
      Response.json({ ok: true, unitId: "not-a-uuid" }, { status: 201 }),
    );

  await act(async () => root.render(createElement(UnitsList)));
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Criar unidade"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  if (!form || !name) throw new Error("Unit form not found");
  setInputValue(name, "Unidade Centro");
  await act(async () => form.requestSubmit());

  expect(container.textContent).toContain(
    "Não foi possível cadastrar a unidade.",
  );
  expect(container.textContent).not.toContain("Unidade cadastrada.");
});

it("prevents duplicate POSTs while a unit creation is pending", async () => {
  let resolvePost: ((response: Response) => void) | undefined;
  const postResponse = new Promise<Response>((resolve) => {
    resolvePost = resolve;
  });
  const unitId = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({ ok: true, canCreate: true, units: [] }),
    )
    .mockImplementationOnce(() => postResponse)
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        canCreate: true,
        units: [
          { id: unitId, name: "Unidade Centro", code: null, status: "active" },
        ],
      }),
    );

  await act(async () => root.render(createElement(UnitsList)));
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Criar unidade"]',
  );
  const name = form?.querySelector<HTMLInputElement>('input[name="name"]');
  if (!form || !name) throw new Error("Unit form not found");
  setInputValue(name, "Unidade Centro");
  await act(async () => {
    form.requestSubmit();
    form.requestSubmit();
  });

  expect(
    fetchMock.mock.calls.filter(([, options]) => options?.method === "POST"),
  ).toHaveLength(1);
  await act(async () => {
    resolvePost?.(Response.json({ ok: true, unitId }, { status: 201 }));
    await postResponse;
  });
  expect(container.textContent).toContain("Unidade cadastrada.");
});

it.each([401, 403, 503])(
  "fails closed for HTTP %s without showing unit data",
  async (status) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ ok: false }, { status }),
    );
    await act(async () => root.render(createElement(UnitsList)));
    expect(container.textContent).toContain(
      "Não foi possível carregar as unidades",
    );
    expect(container.textContent).not.toContain("Unidade Centro");
  },
);

it("fails closed for an invalid payload instead of inventing units", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ ok: true, units: [{ name: "Unidade Centro" }] }),
  );
  await act(async () => root.render(createElement(UnitsList)));
  expect(container.textContent).toContain(
    "Não foi possível carregar as unidades",
  );
  expect(container.textContent).not.toContain("Unidade Centro");
});
