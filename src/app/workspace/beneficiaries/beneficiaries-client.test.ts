// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const component = Object.values(
  import.meta.glob("./beneficiaries-client.tsx", { eager: true }),
)[0] as typeof import("./beneficiaries-client") | undefined;
const BeneficiariesClient = component?.BeneficiariesClient ?? (() => null);

const unitId = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";
const firstPersonId = "6ba7b811-9dad-41d1-80b4-00c04fd430c8";
const secondPersonId = "6ba7b812-9dad-41d1-80b4-00c04fd430c8";
const authorizedUnits = {
  ok: true,
  units: [{ id: unitId, name: "Unidade A", code: null, status: "active" }],
};
const person = {
  id: firstPersonId,
  fullName: "Pessoa Sintética",
  socialName: null,
};

let container: HTMLDivElement;
let root: Root;

function response(body: unknown, status = 200) {
  return Response.json(body, { status });
}

async function renderClient() {
  await act(async () => root.render(createElement(BeneficiariesClient)));
}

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

function setSelectValue(select: HTMLSelectElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLSelectElement.prototype,
    "value",
  )?.set;
  setter?.call(select, value);
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

async function submitSuccessfulSearch(query: string) {
  const input = container.querySelector<HTMLInputElement>(
    'input[type="search"]',
  );
  const form = container.querySelector<HTMLFormElement>(
    '[aria-label="Pesquisar beneficiários"]',
  );
  if (!input || !form) throw new Error("Identity search controls not found");
  setInputValue(input, query);
  await act(async () => form.requestSubmit());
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

describe("BeneficiariesClient", () => {
  it("loads only authorized units and the selected unit's identity list", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      );

    await renderClient();

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/units",
      expect.objectContaining({ method: "GET", cache: "no-store" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      `/api/units/${unitId}/beneficiaries?page=1`,
      expect.objectContaining({ method: "GET", cache: "no-store" }),
    );
    expect(container.textContent).toContain("Unidade A");
    expect(container.textContent).toContain("Pessoa Sintética");
    const registrationLink = container.querySelector<HTMLAnchorElement>(
      'a[href="/workspace/units/6ba7b810-9dad-41d1-80b4-00c04fd430c8/reception?beneficiaryId=6ba7b811-9dad-41d1-80b4-00c04fd430c8"]',
    );
    expect(registrationLink?.textContent).toBe("Registrar entrada");
    expect(
      container.querySelector<HTMLButtonElement>('button[type="submit"]')
        ?.disabled,
    ).toBe(true);
    expect(container.textContent).toContain(
      "Pesquise a identidade central antes de iniciar um novo cadastro.",
    );
  });

  it("enables creation only after an explicit successful identity search", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      );
    await renderClient();
    const createButton = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!createButton || !searchInput || !searchForm)
      throw new Error("Search and registration controls not found");
    expect(createButton.disabled).toBe(true);
    setInputValue(searchInput, "Pessoa Sintética");
    await act(async () => searchForm.requestSubmit());
    expect(createButton.disabled).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("shows no data or registration form when unit authorization returns 403", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      response({ ok: false }, 403),
    );

    await renderClient();

    expect(container.textContent).toContain("Acesso não autorizado");
    expect(container.textContent).not.toContain("Pessoa Sintética");
    expect(container.querySelector("form")).toBeNull();
  });

  it("keeps registration disabled and hides records when list authorization returns 403", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(response({ ok: false }, 403));

    await renderClient();

    expect(container.textContent).toContain("Acesso não autorizado");
    expect(container.textContent).not.toContain("Pessoa Sintética");
    expect(
      container.querySelector<HTMLInputElement>('input[autocomplete="name"]')
        ?.disabled,
    ).toBe(true);
    expect(
      container.querySelector<HTMLButtonElement>('button[type="submit"]')
        ?.disabled,
    ).toBe(true);
  });

  it("posts only the allowed identity fields then refreshes the list", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockResolvedValueOnce(response({ ok: true, id: firstPersonId }, 201))
      .mockResolvedValueOnce(
        response({
          ok: true,
          beneficiaries: [{ ...person, socialName: "Nome Social Sintético" }],
          nextPage: null,
        }),
      );

    await renderClient();
    await submitSuccessfulSearch("Pessoa Sintética");

    const fullName = container.querySelector<HTMLInputElement>(
      'input[autocomplete="name"]',
    );
    const socialName = container.querySelectorAll<HTMLInputElement>("input")[1];
    const setValue = (input: HTMLInputElement, value: string) => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };
    if (!fullName || !socialName) throw new Error("Identity inputs not found");
    setValue(fullName, "Novo Cadastro Sintético");
    setValue(socialName, "Nome Social Sintético");

    await act(async () => {
      container.querySelector("form")?.requestSubmit();
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      `/api/units/${unitId}/beneficiaries`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          fullName: "Novo Cadastro Sintético",
          socialName: "Nome Social Sintético",
        }),
      }),
    );
    expect(container.textContent).toContain("Cadastro enviado.");
    expect(container.textContent).toContain("Nome Social Sintético");
    const continueLink = Array.from(
      container.querySelectorAll<HTMLAnchorElement>("a"),
    ).find((link) => link.textContent === "Prosseguir para recepção");
    expect(continueLink?.getAttribute("href")).toBe(
      `/workspace/units/${unitId}/reception?beneficiaryId=${firstPersonId}`,
    );
    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(
      fetchMock.mock.calls.filter(([, init]) => init?.method === "POST"),
    ).toHaveLength(1);
  });

  it("does not post a second registration while the first is pending", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockResolvedValueOnce(response({ ok: true, id: firstPersonId }, 201))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      );

    await renderClient();
    await submitSuccessfulSearch("Pessoa Sintética");
    const fullName = container.querySelector<HTMLInputElement>(
      'input[autocomplete="name"]',
    );
    if (!fullName) throw new Error("Identity input not found");
    setInputValue(fullName, "Cadastro Sintético");

    await act(async () => {
      const form = container.querySelector("form");
      form?.requestSubmit();
      form?.requestSubmit();
    });

    expect(
      fetchMock.mock.calls.filter(([, init]) => init?.method === "POST"),
    ).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it.each([
    ["missing id", { ok: true }],
    ["invalid id", { ok: true, id: "not-a-uuid" }],
    ["unsuccessful payload", { ok: false, id: firstPersonId }],
  ])("keeps the draft and no reception link for %s", async (_label, body) => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockResolvedValueOnce(response(body, 201));

    await renderClient();
    await submitSuccessfulSearch("Pessoa Sintética");
    const fullName = container.querySelector<HTMLInputElement>(
      'input[autocomplete="name"]',
    );
    if (!fullName) throw new Error("Identity input not found");
    setInputValue(fullName, "Cadastro Sintético");
    await act(async () => {
      container.querySelector("form")?.requestSubmit();
    });

    expect(fullName.value).toBe("Cadastro Sintético");
    expect(container.textContent).toContain(
      "Não foi possível confirmar o cadastro",
    );
    expect(container.textContent).not.toContain("Cadastro enviado.");
    expect(
      [...container.querySelectorAll("a")].some(
        (link) => link.textContent === "Prosseguir para recepção",
      ),
    ).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(
      fetchMock.mock.calls.filter(([, init]) => init?.method === "POST"),
    ).toHaveLength(1);
  });

  it("loads subsequent pages and does not duplicate records", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: 2 }),
      )
      .mockResolvedValueOnce(
        response({
          ok: true,
          beneficiaries: [
            person,
            {
              id: secondPersonId,
              fullName: "Outra Pessoa Sintética",
              socialName: null,
            },
          ],
          nextPage: null,
        }),
      );

    await renderClient();
    const more = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Carregar mais",
    );
    await act(async () => more?.click());

    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      `/api/units/${unitId}/beneficiaries?page=2`,
      expect.objectContaining({ method: "GET" }),
    );
    const rows = Array.from(container.querySelectorAll("li"));
    expect(
      rows.filter(
        (row) => row.querySelector("p")?.textContent === "Pessoa Sintética",
      ),
    ).toHaveLength(1);
    expect(container.textContent).toContain("Outra Pessoa Sintética");
  });

  it("requires three local characters before sending a search request", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      );

    await renderClient();
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!searchInput) throw new Error("Search input not found");
    setInputValue(searchInput, "An");
    await act(async () =>
      container
        .querySelector<HTMLFormElement>(
          '[aria-label="Pesquisar beneficiários"]',
        )
        ?.requestSubmit(),
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(container.textContent).toContain("entre 3 e 100 caracteres");
    expect(container.textContent).toContain("Pessoa Sintética");
    expect(searchInput.getAttribute("aria-invalid")).toBe("true");
    expect(searchInput.getAttribute("aria-describedby")).toBe(
      "beneficiary-search-notice",
    );
    expect(
      container.querySelector("#beneficiary-search-notice")?.textContent,
    ).toContain("entre 3 e 100 caracteres");
  });

  it("keeps the newest search results when an older search resolves later", async () => {
    let resolveOlderSearch!: (value: Response) => void;
    const olderSearch = new Promise<Response>((resolve) => {
      resolveOlderSearch = resolve;
    });
    const currentPerson = {
      id: secondPersonId,
      fullName: "Resultado Atual Sintético",
      socialName: null,
    };
    const stalePerson = {
      id: firstPersonId,
      fullName: "Resultado Antigo Sintético",
      socialName: null,
    };
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockImplementationOnce(() => olderSearch)
      .mockResolvedValueOnce(
        response({
          ok: true,
          beneficiaries: [currentPerson],
          nextPage: null,
        }),
      );

    await renderClient();
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!searchInput || !searchForm)
      throw new Error("Search controls not found");

    setInputValue(searchInput, "Busca Antiga");
    await act(async () => searchForm.requestSubmit());
    setInputValue(searchInput, "Busca Atual");
    await act(async () => searchForm.requestSubmit());
    expect(container.textContent).toContain("Resultado Atual Sintético");

    await act(async () => {
      resolveOlderSearch(
        response({ ok: true, beneficiaries: [stalePerson], nextPage: null }),
      );
      await olderSearch;
    });

    expect(container.textContent).toContain("Resultado Atual Sintético");
    expect(container.textContent).not.toContain("Resultado Antigo Sintético");
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("ignores an obsolete successful search after the newest search fails", async () => {
    let resolveOlderSearch!: (value: Response) => void;
    const olderSearch = new Promise<Response>((resolve) => {
      resolveOlderSearch = resolve;
    });
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      )
      .mockImplementationOnce(() => olderSearch)
      .mockResolvedValueOnce(response({ ok: false }, 503));

    await renderClient();
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    const createButton = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    if (!searchInput || !searchForm || !createButton)
      throw new Error("Search and registration controls not found");

    setInputValue(searchInput, "Busca Antiga");
    await act(async () => searchForm.requestSubmit());
    setInputValue(searchInput, "Busca Atual");
    await act(async () => searchForm.requestSubmit());
    expect(createButton.disabled).toBe(true);

    await act(async () => {
      resolveOlderSearch(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      );
      await olderSearch;
    });

    expect(container.textContent).toContain(
      "Não foi possível carregar a lista. Nenhum dado foi exibido.",
    );
    expect(createButton.disabled).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("blocks queries above 100 Unicode code points before making a request", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      );

    await renderClient();
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!searchInput || !searchForm)
      throw new Error("Search controls not found");
    expect(searchInput.hasAttribute("maxLength")).toBe(false);
    setInputValue(searchInput, "a".repeat(101));
    await act(async () => searchForm.requestSubmit());

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(container.textContent).toContain("entre 3 e 100 caracteres");
  });

  it("accepts exactly 100 multibyte code points", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      );

    await renderClient();
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!searchInput || !searchForm)
      throw new Error("Search controls not found");
    const query = "🙂".repeat(100);
    setInputValue(searchInput, query);
    await act(async () => searchForm.requestSubmit());

    expect(fetchMock).toHaveBeenCalledTimes(3);
    const requestUrl = new URL(
      String(fetchMock.mock.calls[2][0]),
      "https://local.test",
    );
    expect(Array.from(requestUrl.searchParams.get("q") ?? "")).toHaveLength(
      100,
    );
  });

  it("submits q, keeps it on pagination, and clears back to the general list", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: 2 }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      );

    await renderClient();
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!searchInput || !searchForm)
      throw new Error("Search controls not found");
    setInputValue(searchInput, "Ana Silva");
    await act(async () => searchForm.requestSubmit());

    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      `/api/units/${unitId}/beneficiaries?page=1&q=Ana+Silva`,
      expect.objectContaining({ method: "GET", cache: "no-store" }),
    );
    expect(container.textContent).toContain("Pessoa Sintética");

    const more = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Carregar mais",
    );
    await act(async () => more?.click());
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      `/api/units/${unitId}/beneficiaries?page=2&q=Ana+Silva`,
      expect.objectContaining({ method: "GET" }),
    );

    const clear = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Limpar pesquisa",
    );
    await act(async () => clear?.click());
    expect(fetchMock).toHaveBeenNthCalledWith(
      5,
      `/api/units/${unitId}/beneficiaries?page=1`,
      expect.objectContaining({ method: "GET" }),
    );
    expect(container.textContent).toContain("Nenhum cadastro disponível.");
    expect(container.textContent).not.toContain("0 resultados");
  });

  it("shows a search empty-state without a result count", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [], nextPage: null }),
      );

    await renderClient();
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!searchInput || !searchForm)
      throw new Error("Search controls not found");
    setInputValue(searchInput, "Maria");
    await act(async () => searchForm.requestSubmit());

    expect(container.textContent).toContain(
      "Nenhum beneficiário encontrado para esta busca.",
    );
    expect(container.textContent).not.toMatch(
      /\b\d+\s+(resultado|beneficiário)/i,
    );
  });

  it("searches an exact internal ID through the authorized API", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      );

    await renderClient();
    const modeSelect = container.querySelector<HTMLSelectElement>(
      '[aria-label="Buscar beneficiário por"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!modeSelect || !searchForm)
      throw new Error("Internal-ID search controls not found");

    await act(async () => {
      setSelectValue(modeSelect, "id");
      await Promise.resolve();
    });
    const idInput = container.querySelector<HTMLInputElement>(
      'input[aria-label="Número interno do beneficiário"]',
    );
    if (!idInput) throw new Error("Internal-ID input not found");
    setInputValue(idInput, firstPersonId.toUpperCase());
    await act(async () => searchForm.requestSubmit());

    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      `/api/units/${unitId}/beneficiaries?page=1&mode=id&q=${firstPersonId}`,
      expect.objectContaining({ method: "GET", cache: "no-store" }),
    );
    expect(container.textContent).toContain("Pessoa Sintética");
  });

  it("clears previously displayed records when internal-ID search is denied", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(response({ ok: false }, 403));

    await renderClient();
    const modeSelect = container.querySelector<HTMLSelectElement>(
      '[aria-label="Buscar beneficiário por"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!modeSelect || !searchForm)
      throw new Error("Internal-ID search controls not found");
    await act(async () => {
      setSelectValue(modeSelect, "id");
      await Promise.resolve();
    });
    const idInput = container.querySelector<HTMLInputElement>(
      'input[aria-label="Número interno do beneficiário"]',
    );
    if (!idInput) throw new Error("Internal-ID input not found");
    setInputValue(idInput, firstPersonId);
    await act(async () => searchForm.requestSubmit());

    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      `/api/units/${unitId}/beneficiaries?page=1&mode=id&q=${firstPersonId}`,
      expect.objectContaining({ method: "GET" }),
    );
    expect(container.textContent).toContain("Acesso não autorizado");
    expect(container.textContent).not.toContain("Pessoa Sintética");
  });

  it("clears previously displayed records when a search is denied", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      )
      .mockResolvedValueOnce(response({ ok: false }, 403));

    await renderClient();
    const searchInput = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const searchForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Pesquisar beneficiários"]',
    );
    if (!searchInput || !searchForm)
      throw new Error("Search controls not found");
    setInputValue(searchInput, "Pessoa");
    await act(async () => searchForm.requestSubmit());

    expect(container.textContent).toContain("Acesso não autorizado");
    expect(container.textContent).not.toContain("Pessoa Sintética");
  });

  it("hides edit controls unless the list response grants update permission", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({ ok: true, beneficiaries: [person], nextPage: null }),
      );

    await renderClient();

    expect(
      Array.from(container.querySelectorAll("button")).some((button) =>
        button.textContent?.startsWith("Editar "),
      ),
    ).toBe(false);
  });

  it("locks the unit selector while a profile update is pending", async () => {
    const twoUnits = {
      ok: true,
      units: [
        { id: unitId, name: "Unidade A", code: null, status: "active" },
        {
          id: "6ba7b813-9dad-41d1-80b4-00c04fd430c8",
          name: "Unidade B",
          code: null,
          status: "active",
        },
      ],
    };
    let finishPatch: ((value: Response) => void) | undefined;
    const pendingPatch = new Promise<Response>((resolve) => {
      finishPatch = resolve;
    });
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(twoUnits))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [person],
          nextPage: null,
        }),
      )
      .mockReturnValueOnce(pendingPatch)
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [person],
          nextPage: null,
        }),
      );

    await renderClient();
    const unitSelect = container.querySelector<HTMLSelectElement>(
      'select:not([aria-label="Buscar beneficiário por"])',
    );
    const editButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Editar Pessoa Sintética",
    );
    await act(async () => editButton?.click());
    const editForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Editar Pessoa Sintética"]',
    );
    if (!unitSelect || !editForm || !finishPatch)
      throw new Error("Pending profile update controls not found");

    await act(async () => {
      editForm.requestSubmit();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    const lockedWhileSaving = unitSelect.disabled;

    await act(async () => {
      finishPatch?.(response({ ok: true }));
    });

    expect(lockedWhileSaving).toBe(true);
    expect(unitSelect.disabled).toBe(false);
  });

  it("updates only identity fields when the server grants permission", async () => {
    const updatedPerson = {
      ...person,
      fullName: "Pessoa Atualizada",
      socialName: "Nome Social Atualizado",
    };
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [person],
          nextPage: null,
        }),
      )
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [updatedPerson],
          nextPage: null,
        }),
      );

    await renderClient();
    const editButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Editar Pessoa Sintética",
    );
    await act(async () => editButton?.click());

    const editForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Editar Pessoa Sintética"]',
    );
    const nameInput = editForm?.querySelector<HTMLInputElement>(
      'input[autocomplete="name"]',
    );
    const socialInput =
      editForm?.querySelectorAll<HTMLInputElement>("input")[1];
    if (!editForm || !nameInput || !socialInput)
      throw new Error("Edit form not found");
    setInputValue(nameInput, updatedPerson.fullName);
    setInputValue(socialInput, updatedPerson.socialName);
    await act(async () => editForm.requestSubmit());

    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      `/api/units/${unitId}/beneficiaries/${firstPersonId}`,
      expect.objectContaining({
        method: "PATCH",
        headers: expect.objectContaining({
          "content-type": "application/json",
          "if-match": '"1"',
        }),
        body: JSON.stringify({
          fullName: updatedPerson.fullName,
          socialName: updatedPerson.socialName,
        }),
      }),
    );
    expect(container.textContent).toContain("Dados atualizados.");
    expect(container.textContent).toContain(updatedPerson.fullName);
    expect(container.textContent).toContain(updatedPerson.socialName);
    expect(container.textContent).not.toContain(person.fullName);
  });

  it("sends null when clearing a beneficiary social name", async () => {
    const existingPerson = { ...person, socialName: "Nome Social Antigo" };
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [existingPerson],
          nextPage: null,
        }),
      )
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [{ ...existingPerson, socialName: null }],
          nextPage: null,
        }),
      );

    await renderClient();
    const editButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Editar Pessoa Sintética",
    );
    await act(async () => editButton?.click());
    const editForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Editar Pessoa Sintética"]',
    );
    const socialInput =
      editForm?.querySelectorAll<HTMLInputElement>("input")[1];
    if (!editForm || !socialInput)
      throw new Error("Edit social name input not found");
    setInputValue(socialInput, "");
    await act(async () => editForm.requestSubmit());

    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      `/api/units/${unitId}/beneficiaries/${firstPersonId}`,
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({
          fullName: existingPerson.fullName,
          socialName: null,
        }),
      }),
    );
    expect(container.textContent).toContain("Dados atualizados.");
    expect(container.textContent).not.toContain("Nome Social Antigo");
  });

  it("refreshes a stale edit without saving and reopens with the latest profile version", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [{ ...person, profileVersion: 3 }],
          nextPage: null,
        }),
      )
      .mockResolvedValueOnce(response({ ok: false }, 412))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [{ ...person, profileVersion: 4 }],
          nextPage: null,
        }),
      )
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [{ ...person, profileVersion: 5 }],
          nextPage: null,
        }),
      );

    await renderClient();
    const editButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Editar Pessoa Sintética",
    );
    await act(async () => editButton?.click());
    const editForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Editar Pessoa Sintética"]',
    );
    await act(async () => editForm?.requestSubmit());

    expect(container.textContent).toContain(
      "Este cadastro mudou desde a abertura da edição",
    );
    expect(container.textContent).not.toContain("Dados atualizados.");
    const refreshButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Atualizar lista",
    );
    await act(async () => refreshButton?.click());
    expect(container.textContent).not.toContain(
      "Este cadastro mudou desde a abertura da edição",
    );
    expect(
      Array.from(container.querySelectorAll("button")).some(
        (button) => button.textContent === "Editar Pessoa Sintética",
      ),
    ).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(4);

    const refreshedEditButton = Array.from(
      container.querySelectorAll("button"),
    ).find((button) => button.textContent === "Editar Pessoa Sintética");
    await act(async () => refreshedEditButton?.click());
    const refreshedEditForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Editar Pessoa Sintética"]',
    );
    if (!refreshedEditForm) throw new Error("Refreshed edit form not found");

    expect(fetchMock).toHaveBeenCalledTimes(4);
    await act(async () => refreshedEditForm.requestSubmit());

    expect(fetchMock).toHaveBeenNthCalledWith(
      5,
      `/api/units/${unitId}/beneficiaries/${firstPersonId}`,
      expect.objectContaining({
        method: "PATCH",
        headers: expect.objectContaining({ "if-match": '"4"' }),
      }),
    );
    expect(container.textContent).toContain("Dados atualizados.");
  });

  it("clears displayed identity and fails closed when an update is denied", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [person],
          nextPage: null,
        }),
      )
      .mockResolvedValueOnce(response({ ok: false }, 403));

    await renderClient();
    const editButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Editar Pessoa Sintética",
    );
    await act(async () => editButton?.click());
    const editForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Editar Pessoa Sintética"]',
    );
    await act(async () => editForm?.requestSubmit());

    expect(container.textContent).toContain("Acesso não autorizado");
    expect(container.textContent).not.toContain("Pessoa Sintética");
    expect(container.textContent).not.toContain("Dados atualizados.");
    expect(
      Array.from(container.querySelectorAll("button")).some((button) =>
        button.textContent?.startsWith("Editar "),
      ),
    ).toBe(false);
  });

  it("does not show success when PATCH returns an invalid success body", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(authorizedUnits))
      .mockResolvedValueOnce(
        response({
          ok: true,
          canUpdate: true,
          beneficiaries: [person],
          nextPage: null,
        }),
      )
      .mockResolvedValueOnce(response({ ok: false }));

    await renderClient();
    const editButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Editar Pessoa Sintética",
    );
    await act(async () => editButton?.click());
    const editForm = container.querySelector<HTMLFormElement>(
      '[aria-label="Editar Pessoa Sintética"]',
    );
    await act(async () => editForm?.requestSubmit());

    expect(container.textContent).toContain("Não foi possível atualizar.");
    expect(container.textContent).not.toContain("Dados atualizados.");
    expect(
      container.querySelector<HTMLInputElement>(
        '[aria-label="Editar Pessoa Sintética"] input[autocomplete="name"]',
      )?.value,
    ).toBe("Pessoa Sintética");
  });
});
