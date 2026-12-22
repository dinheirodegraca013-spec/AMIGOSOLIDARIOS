// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, type Mock, vi } from "vitest";
import { receptionFormDefinitions } from "../../../../../lib/reception/form-definitions";
import { buildReceptionRegistrationPath } from "../../../beneficiaries/data-contract";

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
let failVisitRefresh = false;
let denyVisitMutation = false;
let failBeneficiarySearch = false;
let denyBeneficiaryDeepLink = false;
let nextVisitsPage: number | null = null;
let currentVisits = [
  {
    id: visitId,
    beneficiaryId,
    beneficiaryName: "Nome sintético",
    checkedInAt: "2026-12-14T12:00:00Z",
    checkedOutAt: null,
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
      checkedOutAt: null,
      version: 1,
    },
  ];
  failVisitRefresh = false;
  denyVisitMutation = false;
  failBeneficiarySearch = false;
  denyBeneficiaryDeepLink = false;
  nextVisitsPage = null;
  fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (input, init) => {
      const url = String(input);
      if (
        url.includes(`/api/units/${unitId}/reception`) &&
        (!init?.method || init.method === "GET")
      ) {
        if (url.includes("view=history"))
          return Response.json({
            ok: true,
            nextPage: null,
            visits: [
              {
                ...currentVisits[0],
                checkedOutAt: "2026-12-14T13:00:00Z",
              },
            ],
          });
        if (url.includes("page=2"))
          return Response.json({
            ok: true,
            nextPage: null,
            visits: [
              {
                ...currentVisits[0],
                id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
                beneficiaryName: "Segundo nome sintético",
              },
            ],
          });
        return failVisitRefresh
          ? Response.json({ ok: false }, { status: 503 })
          : Response.json({
              ok: true,
              visits: currentVisits,
              nextPage: nextVisitsPage,
            });
      }
      if (url.endsWith(`/beneficiaries/${beneficiaryId}`))
        return denyBeneficiaryDeepLink
          ? Response.json({ ok: false }, { status: 403 })
          : Response.json({
              ok: true,
              beneficiary: {
                id: beneficiaryId,
                fullName: "Nome sintético",
                socialName: null,
              },
            });
      if (url.includes("/beneficiaries?") && failBeneficiarySearch)
        return Response.json({ ok: false }, { status: 503 });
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
        if (denyVisitMutation)
          return Response.json({ ok: false }, { status: 403 });
        currentVisits = [];
        return Response.json({ ok: true, id: visitId });
      }
      return Response.json({ ok: false }, { status: 403 });
    });
});
async function settle(delay = 0) {
  await act(async () => new Promise((resolve) => setTimeout(resolve, delay)));
}
async function render(initialBeneficiaryId?: string) {
  await act(async () =>
    root.render(createElement(ReceptionDesk, { unitId, initialBeneficiaryId })),
  );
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

it("clears previously loaded visits when check-out permission is denied", async () => {
  await render();
  expect(container.textContent).toContain("Nome sintético");
  denyVisitMutation = true;

  const checkout = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === "Registrar check-out",
  );
  await act(async () => checkout?.click());
  await settle();

  expect(container.textContent).not.toContain("Nome sintético");
  expect(container.textContent).toContain(
    "Nenhuma visita aberta visível nesta unidade.",
  );
});

it("shows closed visits in a separate history view without check-out controls", async () => {
  await render();
  const history = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === "Encerradas",
  );
  await act(async () => history?.click());
  await settle();

  expect(container.textContent).toContain("Histórico de visitas");
  expect(container.textContent).toContain("Saída:");
  expect(
    [...container.querySelectorAll("button")].some(
      (item) => item.textContent === "Registrar check-out",
    ),
  ).toBe(false);
  expect(
    fetchMock.mock.calls.some(([url]) => String(url).includes("view=history")),
  ).toBe(true);
});

it("refreshes the selected visits view from its first page", async () => {
  await render();
  const history = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === "Encerradas",
  );
  await act(async () => history?.click());
  await settle();

  const callsBeforeRefresh = fetchMock.mock.calls.length;
  const refresh = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === "Atualizar visitas",
  );
  await act(async () => refresh?.click());
  await settle();

  const refreshCalls = fetchMock.mock.calls
    .slice(callsBeforeRefresh)
    .map(([url]) => String(url));
  expect(
    refreshCalls.some((url) => {
      const parsed = new URL(url);
      return (
        parsed.pathname === `/api/units/${unitId}/reception` &&
        parsed.searchParams.get("view") === "history" &&
        parsed.searchParams.get("page") === null
      );
    }),
  ).toBe(true);
  expect(container.textContent).toContain("Histórico de visitas");
});

it("returns to open visits after checking in from history", async () => {
  await render();
  const history = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === "Encerradas",
  );
  await act(async () => history?.click());
  await settle();
  await selectBeneficiary();

  const form = container.querySelector("form") as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  await settle();

  expect(container.textContent).toContain("Visitas sem check-out");
  expect(container.textContent).not.toContain("Histórico de visitas");
  expect(
    [...container.querySelectorAll("button")].some(
      (item) => item.textContent === "Registrar check-out",
    ),
  ).toBe(true);
});

it("ignores a delayed open-visit response after switching to history", async () => {
  let resolveOpenRequest: ((response: Response) => void) | undefined;
  const delayedOpenRequest = new Promise<Response>((resolve) => {
    resolveOpenRequest = resolve;
  });
  const defaultFetch = fetchMock.getMockImplementation();
  if (!defaultFetch) throw new Error("Expected the reception fetch mock.");
  fetchMock.mockImplementation(async (input, init) => {
    const url = String(input);
    if (
      url.includes(`/api/units/${unitId}/reception`) &&
      (!init?.method || init.method === "GET") &&
      !url.includes("view=history")
    )
      return delayedOpenRequest;
    return defaultFetch(input, init);
  });

  await render();
  const history = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === "Encerradas",
  );
  await act(async () => history?.click());
  await settle();
  expect(container.textContent).toContain("Saída:");

  await act(async () => {
    resolveOpenRequest?.(
      Response.json({ ok: true, visits: currentVisits, nextPage: null }),
    );
    await delayedOpenRequest;
  });
  await settle();

  expect(container.textContent).toContain("Histórico de visitas");
  expect(container.textContent).toContain("Saída:");
  expect(
    [...container.querySelectorAll("button")].some(
      (item) => item.textContent === "Registrar check-out",
    ),
  ).toBe(false);
});

it("loads the next visit page and appends it to the current list", async () => {
  nextVisitsPage = 2;
  await render();
  const loadMore = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === "Carregar mais visitas",
  );
  await act(async () => loadMore?.click());
  await settle();

  expect(container.textContent).toContain("Nome sintético");
  expect(container.textContent).toContain("Segundo nome sintético");
  expect(
    fetchMock.mock.calls.some(([url]) => String(url).includes("page=2")),
  ).toBe(true);
  expect(
    [...container.querySelectorAll("button")].some(
      (item) => item.textContent === "Carregar mais visitas",
    ),
  ).toBe(false);
});

it("searches an existing beneficiary and posts only the selected id for check-in", async () => {
  await render();
  expect(container.querySelector('a[href*="/queue?"]')).toBeNull();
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
  expect(
    container.querySelector('a[href*="/queue?"]')?.getAttribute("href"),
  ).toBe(`/workspace/units/${unitId}/queue?beneficiaryId=${beneficiaryId}`);
  expect(container.textContent).toContain(
    "nenhuma entrada na fila será criada automaticamente",
  );
  expect(
    fetchMock.mock.calls.some(([url]) => String(url).includes("/queue/")),
  ).toBe(false);
});

it("does not announce check-in when a 2xx response body is invalid", async () => {
  const defaultFetch = fetchMock.getMockImplementation();
  if (!defaultFetch) throw new Error("Expected the reception fetch mock.");
  fetchMock.mockImplementation(async (input, init) => {
    if (
      String(input).endsWith(`/api/units/${unitId}/reception`) &&
      init?.method === "POST"
    )
      return Response.json({ ok: false }, { status: 201 });
    return defaultFetch(input, init);
  });
  await render();
  await selectBeneficiary();

  const checkIn = [...container.querySelectorAll("button")].find(
    (button) => button.textContent?.trim() === "Registrar check-in",
  );
  if (!checkIn) throw new Error("Ação de check-in ausente");
  await act(async () => checkIn.click());

  expect(container.querySelector('[role="alert"]')?.textContent).toContain(
    "Não foi possível confirmar o check-in",
  );
  expect(
    container.querySelector<HTMLSelectElement>("#beneficiary-choice")?.value,
  ).toBe(beneficiaryId);
  expect(container.querySelector('a[href*="/queue?"]')).toBeNull();
  expect(container.textContent).not.toContain("Check-in registrado.");
});

it("limpa pesquisa e seleção da recepção sem registrar check-in", async () => {
  await render();
  await selectBeneficiary();

  const search = container.querySelector(
    "#beneficiary-search",
  ) as HTMLInputElement;
  const choice = container.querySelector(
    "#beneficiary-choice",
  ) as HTMLSelectElement;
  expect(choice.value).toBe(beneficiaryId);

  const clear = [...container.querySelectorAll("button")].find(
    (button) => button.textContent?.trim() === "Limpar pesquisa",
  );
  if (!clear) throw new Error("Ação para limpar pesquisa não encontrada");
  await act(async () =>
    clear.dispatchEvent(new MouseEvent("click", { bubbles: true })),
  );
  await settle();

  expect(search.value).toBe("");
  expect(choice.value).toBe("");
  expect(
    [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Registrar check-in",
    )?.disabled,
  ).toBe(true);
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(
    false,
  );
});

it("does not create a duplicate visit on repeated check-in submission", async () => {
  await render();
  await selectBeneficiary();
  const form = container.querySelector("form") as HTMLFormElement;

  await act(async () => {
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
  });
  await settle();

  expect(
    fetchMock.mock.calls.filter(
      ([url, init]) =>
        String(url).endsWith(`/api/units/${unitId}/reception`) &&
        init?.method === "POST",
    ),
  ).toHaveLength(1);
  expect(container.textContent).toContain("Check-in registrado.");
});

it("clears the previous reception choice while a new beneficiary search loads", async () => {
  const nextBeneficiaryId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
  const defaultFetch = fetchMock.getMockImplementation();
  let finishNextSearch: ((response: Response) => void) | undefined;
  fetchMock.mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.includes("/beneficiaries?") && url.includes("q=Ana"))
      return await new Promise<Response>((resolve) => {
        finishNextSearch = resolve;
      });
    return defaultFetch?.(input, init) ?? Response.json({ ok: false });
  });

  await render();
  await selectBeneficiary();
  const search = container.querySelector(
    "#beneficiary-search",
  ) as HTMLInputElement;
  setValue(search, "Ana");

  const choice = container.querySelector(
    "#beneficiary-choice",
  ) as HTMLSelectElement;
  const checkIn = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Registrar check-in",
  );
  expect(choice.value).toBe("");
  expect(
    [...choice.options].some((option) => option.value === beneficiaryId),
  ).toBe(false);
  expect(checkIn?.disabled).toBe(true);

  await settle(300);
  expect(finishNextSearch).toBeTypeOf("function");
  const form = container.querySelector("form") as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(
    false,
  );

  await act(async () => {
    finishNextSearch?.(
      Response.json({
        ok: true,
        beneficiaries: [
          { id: nextBeneficiaryId, fullName: "Ana Souza", socialName: null },
        ],
      }),
    );
  });
  await settle();
  const updatedChoice = container.querySelector(
    "#beneficiary-choice",
  ) as HTMLSelectElement;
  expect(updatedChoice.options[1]?.value).toBe(nextBeneficiaryId);
  expect(updatedChoice.value).toBe("");
});

it("clears an obsolete beneficiary-search error when the query becomes too short", async () => {
  failBeneficiarySearch = true;
  await render();
  const input = container.querySelector(
    "#beneficiary-search",
  ) as HTMLInputElement;
  setValue(input, "Nome");
  await settle(300);
  expect(container.textContent).toContain(
    "Busca de cadastros indisponível para esta unidade.",
  );

  setValue(input, "No");
  await settle();
  expect(container.textContent).not.toContain(
    "Busca de cadastros indisponível para esta unidade.",
  );
});

it("revalidates a deep-linked beneficiary and preselects without checking in", async () => {
  await render(beneficiaryId);

  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/beneficiaries/${beneficiaryId}`,
    { cache: "no-store" },
  );
  expect(
    (container.querySelector("#beneficiary-choice") as HTMLSelectElement).value,
  ).toBe(beneficiaryId);
  expect(container.textContent).toContain("Nome sintético");
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(
    false,
  );
});

it("connects the M03 registration link to M05's authorized, non-mutating preselection", async () => {
  const link = buildReceptionRegistrationPath(unitId, beneficiaryId);
  expect(link).not.toBeNull();
  const [path, query] = link?.split("?") ?? [];
  const parameters = new URLSearchParams(query);

  expect(path).toBe(`/workspace/units/${unitId}/reception`);
  expect([...parameters.keys()]).toEqual(["beneficiaryId"]);
  expect(parameters.get("beneficiaryId")).toBe(beneficiaryId);

  await render(parameters.get("beneficiaryId") ?? undefined);

  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/beneficiaries/${beneficiaryId}`,
    { cache: "no-store" },
  );
  expect(
    (container.querySelector("#beneficiary-choice") as HTMLSelectElement).value,
  ).toBe(beneficiaryId);
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(
    false,
  );
});

it("does not preselect a deep-linked beneficiary rejected by the authorized API", async () => {
  denyBeneficiaryDeepLink = true;
  await render(beneficiaryId);

  expect(
    (container.querySelector("#beneficiary-choice") as HTMLSelectElement).value,
  ).toBe("");
  expect(container.textContent).toContain(
    "Cadastro não autorizado ou indisponível para esta unidade.",
  );
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(
    false,
  );
});

it("ignores an invalid deep-link identifier without calling the API", async () => {
  await render("not-a-uuid");

  expect(
    fetchMock.mock.calls.some(([input]) =>
      String(input).includes("/beneficiaries/not-a-uuid"),
    ),
  ).toBe(false);
  expect(
    (container.querySelector("#beneficiary-choice") as HTMLSelectElement).value,
  ).toBe("");
});

it("reports a successful check-in when refreshing the visit list fails", async () => {
  await render();
  await selectBeneficiary();
  failVisitRefresh = true;
  const form = container.querySelector("form") as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );

  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/reception`,
    expect.objectContaining({ method: "POST" }),
  );
  expect(container.textContent).toContain(
    "Check-in registrado, mas não foi possível atualizar a lista de visitas.",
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
  setValue(mode, "id");
  const input = container.querySelector(
    "#beneficiary-search",
  ) as HTMLInputElement;
  setValue(input, beneficiaryId);
  await settle(300);
  expect(fetchMock).toHaveBeenCalledWith(
    `/api/units/${unitId}/beneficiaries?mode=id&q=${beneficiaryId}`,
    { cache: "no-store" },
  );
});

it("keeps CPF and phone search hidden until institutional approval", async () => {
  await render();
  const mode = container.querySelector(
    "#beneficiary-search-mode",
  ) as HTMLSelectElement;

  expect([...mode.options].map((option) => option.value)).toEqual([
    "name",
    "id",
  ]);
  expect(container.textContent).toContain(
    "Busca por CPF e telefone indisponível até aprovação institucional.",
  );
});

it("keeps F01-F08 as a preview and blocks request submission until homologation", async () => {
  await render();
  await selectBeneficiary();
  await selectOfficialForm("F08");
  expect(container.textContent).toContain(
    "Nenhuma solicitação será enviada ou armazenada até a homologação institucional.",
  );
  const submitButton = [...container.querySelectorAll("button")].find(
    (button) => button.textContent?.includes("Envio bloqueado"),
  );
  expect(submitButton?.disabled).toBe(true);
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
  expect(container.textContent).toContain(
    "o envio e o armazenamento deste formulário estão bloqueados",
  );
});

it.each(["F01", "F02", "F03", "F04", "F05", "F06", "F07", "F08"])(
  "keeps %s request submission disabled before homologation",
  async (formId) => {
    await render();
    await selectBeneficiary();
    await selectOfficialForm(formId);

    const submitButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.includes("Envio bloqueado"),
    );
    expect(submitButton?.disabled).toBe(true);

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
  },
);

it("does not send referral or personal fields from F01 preview", async () => {
  await render();
  await selectBeneficiary();
  await selectOfficialForm("F01");
  expect(container.querySelector("#F01-address")).toBeNull();
  setValue(
    container.querySelector("#F01-referral") as HTMLInputElement,
    "Procura espontânea",
  );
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
});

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
