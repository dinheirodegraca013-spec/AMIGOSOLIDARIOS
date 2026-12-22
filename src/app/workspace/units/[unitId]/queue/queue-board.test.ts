// @vitest-environment happy-dom
import { act, createElement, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, type Mock, vi } from "vitest";
import UnitQueuePage from "./page";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/server", () => ({ connection: vi.fn(async () => undefined) }));
vi.mock("../../../../../lib/auth/redirects", () => ({
  getAuthRedirectOrigin: vi.fn(() => "http://localhost:3000"),
}));
vi.mock("../../../../../lib/auth/synthetic-user", () => ({
  isApprovedSyntheticUser: vi.fn(() => true),
}));
vi.mock("../../../../../lib/security/csp", () => ({
  getCspDeploymentTarget: vi.fn(() => "development"),
}));
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseServerComponentClient: vi.fn(async () => ({
    auth: {
      getUser: vi.fn(async () => ({
        data: { user: { id: "synthetic-user" } },
        error: null,
      })),
      mfa: {
        getAuthenticatorAssuranceLevel: vi.fn(async () => ({
          data: { currentLevel: "aal2", nextLevel: "aal2" },
          error: null,
        })),
      },
    },
  })),
}));

const component = Object.values(
  import.meta.glob("./queue-board.tsx", { eager: true }),
)[0] as typeof import("./queue-board") | undefined;
const QueueBoard = component?.QueueBoard ?? (() => null);
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const departmentId = "12121212-1212-4121-8121-121212121212";
const otherDepartmentId = "13131313-1313-4131-8131-131313131313";
const caseId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const passageId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const serviceId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const destinationId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const beneficiaryId = "ffffffff-ffff-4fff-8fff-ffffffffffff";
const nextPassageId = "cacacaca-caca-4aca-8aca-cacacacacaca";
const nextCaseId = "bcbcbcbc-bcbc-4bcb-8bcb-bcbcbcbcbcbc";
const pageCursor = { arrivedAt: "2026-12-14T12:00:00.000Z", id: passageId };
const item = {
  id: passageId,
  caseId,
  beneficiaryId,
  beneficiaryName: "Maria Silva",
  serviceId,
  serviceName: "Acolhimento",
  serviceActive: true,
  serviceDepartmentActive: true,
  status: "waiting",
  version: 1,
  arrivedAt: "2026-12-14T12:00:00.000Z",
};
function queue(
  items = [item],
  canRead = true,
  canManage = true,
  nextCursor: { arrivedAt: string; id: string } | null = null,
) {
  return Response.json({ ok: true, canRead, canManage, items, nextCursor });
}
let root: Root;
let container: HTMLDivElement;
let fetchMock: Mock<typeof fetch>;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/queue/departments"))
        return Response.json({
          ok: true,
          departments: [
            { id: departmentId, name: "Acolhimento" },
            { id: otherDepartmentId, name: "Orientação" },
          ],
        });
      if (url.includes("/queue?") && url.includes("departmentId="))
        return queue();
      if (url.includes("/services?") && url.includes("departmentId="))
        return Response.json({
          ok: true,
          canRead: true,
          canManage: true,
          services: [
            {
              id: serviceId,
              name: "Acolhimento",
              status: "active",
              version: 1,
            },
            {
              id: destinationId,
              name: "Orientação",
              status: "active",
              version: 1,
            },
          ],
        });
      if (url.includes("/beneficiaries?"))
        return Response.json({
          ok: true,
          beneficiaries: [
            { id: beneficiaryId, full_name: "Maria Silva", social_name: null },
          ],
        });
      if (url.endsWith(`/beneficiaries/${beneficiaryId}`))
        return Response.json({
          ok: true,
          beneficiary: {
            id: beneficiaryId,
            fullName: "Maria Silva",
            socialName: null,
          },
        });
      if (url.includes(`/queue/${caseId}?departmentId=`))
        return Response.json({
          ok: true,
          case: { id: caseId, beneficiaryName: "Maria Silva" },
          passages: [],
        });
      return Response.json({ ok: true });
    });
});
async function settle() {
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}
async function render(
  initialBeneficiaryId?: string,
  invalidBeneficiaryLink = false,
) {
  await act(async () =>
    root.render(
      createElement(QueueBoard, {
        unitId,
        initialBeneficiaryId,
        invalidBeneficiaryLink,
      }),
    ),
  );
  await settle();
}
async function selectDepartment(id = departmentId) {
  const select = container.querySelector(
    'select[aria-label="Setor autorizado"]',
  ) as HTMLSelectElement;
  await act(async () => {
    select.value = id;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await settle();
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
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("prefills a beneficiary only after validating the unit-scoped detail response", async () => {
  await render(beneficiaryId);
  await selectDepartment();
  const beneficiary = container.querySelector(
    "form select:nth-of-type(1)",
  ) as HTMLSelectElement;
  expect(beneficiary.value).toBe(beneficiaryId);
  expect(beneficiary.options[beneficiary.selectedIndex]?.textContent).toBe(
    "Maria Silva",
  );
  expect(
    fetchMock.mock.calls.some(
      ([url, init]) =>
        String(url).endsWith(`/beneficiaries/${beneficiaryId}`) &&
        (init as RequestInit | undefined)?.method === "GET",
    ),
  ).toBe(true);
  expect(
    fetchMock.mock.calls.some(
      ([, init]) => (init as RequestInit | undefined)?.method === "POST",
    ),
  ).toBe(false);
});

it("fails closed for invalid or unvalidated beneficiary deep links", async () => {
  await render("not-a-uuid");
  await selectDepartment();
  expect(container.textContent).toContain("Link de beneficiário inválido");
  expect(
    fetchMock.mock.calls.some(([url]) =>
      String(url).includes("/beneficiaries/not-a-uuid"),
    ),
  ).toBe(false);
  expect(
    fetchMock.mock.calls.some(
      ([, init]) => (init as RequestInit | undefined)?.method === "POST",
    ),
  ).toBe(false);
});

it("passes invalid and duplicate beneficiary links to the real queue page warning", async () => {
  for (const value of ["not-a-uuid", [beneficiaryId, beneficiaryId]]) {
    const element = (await UnitQueuePage({
      params: Promise.resolve({ unitId }),
      searchParams: Promise.resolve({ beneficiaryId: value }),
    })) as ReactElement<{
      initialBeneficiaryId?: string;
      invalidBeneficiaryLink: boolean;
    }>;
    expect(element.props.initialBeneficiaryId).toBeUndefined();
    expect(element.props.invalidBeneficiaryLink).toBe(true);
    await render(
      element.props.initialBeneficiaryId,
      element.props.invalidBeneficiaryLink,
    );
    expect(container.textContent).toContain("Link de beneficiário inválido");
    expect(
      fetchMock.mock.calls.some(
        ([, init]) => (init as RequestInit | undefined)?.method === "POST",
      ),
    ).toBe(false);
    await act(async () => root.render(null));
  }
});

it("preserves a manual beneficiary selection when the deep-link lookup is late", async () => {
  const manualBeneficiaryId = "abababab-abab-4bab-8bab-abababababab";
  let finishLookup: ((response: Response) => void) | undefined;
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith(`/beneficiaries/${beneficiaryId}`))
      return await new Promise<Response>((resolve) => {
        finishLookup = resolve;
      });
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?") && url.includes("departmentId="))
      return queue();
    if (url.includes("/services?"))
      return Response.json({
        ok: true,
        canRead: true,
        canManage: true,
        services: [
          { id: serviceId, name: "Acolhimento", status: "active", version: 1 },
        ],
      });
    if (url.includes("/beneficiaries?"))
      return Response.json({
        ok: true,
        beneficiaries: [
          {
            id: manualBeneficiaryId,
            full_name: "Ana Silva",
            social_name: null,
          },
        ],
      });
    return Response.json({ ok: true });
  });
  await render(beneficiaryId);
  await selectDepartment();
  const search = container.querySelector("input") as HTMLInputElement;
  setInputValue(search, "Ana");
  await act(async () => new Promise((resolve) => setTimeout(resolve, 300)));
  const beneficiary = container.querySelector(
    "form select:nth-of-type(1)",
  ) as HTMLSelectElement;
  expect(beneficiary.options[1]?.value).toBe(manualBeneficiaryId);
  await act(async () => {
    beneficiary.value = manualBeneficiaryId;
    beneficiary.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await act(async () => {
    finishLookup?.(
      Response.json({
        ok: true,
        beneficiary: {
          id: beneficiaryId,
          fullName: "Maria Silva",
          socialName: null,
        },
      }),
    );
  });
  await settle();
  expect(beneficiary.value).toBe(manualBeneficiaryId);
  expect(
    fetchMock.mock.calls.some(
      ([, init]) => (init as RequestInit | undefined)?.method === "POST",
    ),
  ).toBe(false);
});

it("clears old beneficiary search results while the next query is loading", async () => {
  const nextBeneficiaryId = "abababab-abab-4bab-8bab-abababababab";
  let finishNextSearch: ((response: Response) => void) | undefined;
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes("/beneficiaries?") && url.includes("q=Mar"))
      return Response.json({
        ok: true,
        beneficiaries: [
          {
            id: beneficiaryId,
            full_name: "Maria Silva",
            social_name: null,
          },
        ],
      });
    if (url.includes("/beneficiaries?") && url.includes("q=Ana"))
      return await new Promise<Response>((resolve) => {
        finishNextSearch = resolve;
      });
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?") && url.includes("departmentId="))
      return queue();
    if (url.includes("/services?"))
      return Response.json({
        ok: true,
        canRead: true,
        canManage: true,
        services: [
          { id: serviceId, name: "Acolhimento", status: "active", version: 1 },
        ],
      });
    return Response.json({ ok: true });
  });
  await render();
  await selectDepartment();
  const search = container.querySelector("input") as HTMLInputElement;
  setInputValue(search, "Mar");
  await act(async () => new Promise((resolve) => setTimeout(resolve, 300)));

  let beneficiary = container.querySelector(
    "form select",
  ) as HTMLSelectElement | null;
  expect(beneficiary?.options[1]?.value).toBe(beneficiaryId);

  setInputValue(search, "Ana");
  beneficiary = container.querySelector("form select");
  expect(beneficiary?.value).toBe("");
  expect(
    [...(beneficiary?.options ?? [])].some(
      (option) => option.value === beneficiaryId,
    ),
  ).toBe(false);
  await act(async () => new Promise((resolve) => setTimeout(resolve, 300)));
  expect(finishNextSearch).toBeTypeOf("function");
  expect(
    [
      ...(container.querySelector("form select") as HTMLSelectElement).options,
    ].some((option) => option.value === beneficiaryId),
  ).toBe(false);

  await act(async () => {
    finishNextSearch?.(
      Response.json({
        ok: true,
        beneficiaries: [
          {
            id: nextBeneficiaryId,
            full_name: "Ana Souza",
            social_name: null,
          },
        ],
      }),
    );
  });
  await settle();
  beneficiary = container.querySelector("form select");
  expect(beneficiary?.options[1]?.value).toBe(nextBeneficiaryId);
  expect(
    fetchMock.mock.calls.some(
      ([, init]) => (init as RequestInit | undefined)?.method === "POST",
    ),
  ).toBe(false);
});

it("does not preselect or create an entry when beneficiary lookup is denied", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith(`/beneficiaries/${beneficiaryId}`))
      return Response.json({ ok: false }, { status: 403 });
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?")) return queue();
    if (url.includes("/services?"))
      return Response.json({
        ok: true,
        canRead: true,
        canManage: true,
        services: [
          { id: serviceId, name: "Acolhimento", status: "active", version: 1 },
        ],
      });
    return Response.json({ ok: true });
  });
  await render(beneficiaryId);
  await selectDepartment();
  expect(container.textContent).toContain("Não foi possível validar");
  expect(
    [...container.querySelectorAll("form select")].some((select) =>
      [...(select as HTMLSelectElement).options].some(
        (option) => option.value === beneficiaryId,
      ),
    ),
  ).toBe(false);
  expect(
    fetchMock.mock.calls.some(
      ([, init]) => (init as RequestInit | undefined)?.method === "POST",
    ),
  ).toBe(false);
});

it("lists only after selecting an authorized sector and shows minimal identity/actions", async () => {
  await render();
  expect(container.textContent).not.toContain("Maria Silva");
  expect(container.textContent).toContain("Selecione um setor autorizado");
  await selectDepartment();
  expect(container.textContent).toContain("Maria Silva");
  expect(container.textContent).toContain("Acolhimento");
  expect(container.textContent).toContain("Chegada:");
  expect(
    [...container.querySelectorAll("button")].some(
      (button) => button.textContent === "Histórico",
    ),
  ).toBe(true);
  expect(container.textContent).toContain("Chamar");
  expect(container.textContent).toContain("Cancelar");
  expect(container.textContent).not.toMatch(
    /prioridade|espera estimada|diagnóstico|medicação|descrição clínica/i,
  );
  const queueCall = fetchMock.mock.calls.find(([url]) =>
    String(url).includes("/queue?departmentId="),
  );
  expect(String(queueCall?.[0])).toContain(`departmentId=${departmentId}`);
});

it("loads queue pages by cursor and appends without duplicate passages", async () => {
  const nextItem = {
    ...item,
    id: nextPassageId,
    caseId: nextCaseId,
    beneficiaryName: "Pessoa da próxima página",
    arrivedAt: "2026-12-14T12:01:00.000Z",
  };
  const nextPageItems = [
    item,
    ...Array.from({ length: 49 }, (_, index) => {
      const sequence = String(index + 1).padStart(12, "0");
      return {
        ...nextItem,
        id: `50000000-0000-4000-8000-${sequence}`,
        caseId: `60000000-0000-4000-8000-${sequence}`,
        beneficiaryName: `Fila paginada ${index + 1}`,
        arrivedAt: new Date(
          Date.parse(item.arrivedAt) + (index + 1) * 60_000,
        ).toISOString(),
      };
    }),
  ];
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?") && url.includes("cursorArrivedAt="))
      return queue(nextPageItems);
    if (url.includes("/queue?")) return queue([item], true, true, pageCursor);
    return Response.json({ ok: true, services: [] });
  });
  await render();
  await selectDepartment();

  const loadMore = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Carregar mais entradas",
  );
  expect(loadMore).toBeTruthy();
  await act(async () => loadMore?.click());
  await settle();

  const pageCall = fetchMock.mock.calls.find(([url]) =>
    String(url).includes("cursorArrivedAt="),
  );
  expect(String(pageCall?.[0])).toContain(
    `cursorArrivedAt=${encodeURIComponent(pageCursor.arrivedAt)}`,
  );
  expect(String(pageCall?.[0])).toContain(`cursorId=${passageId}`);
  expect(container.textContent).toContain("Fila paginada 49");
  expect(
    container.querySelectorAll('[aria-label="Entradas da fila"] li'),
  ).toHaveLength(50);
  expect(
    [...container.querySelectorAll("button")].some(
      (button) => button.textContent === "Carregar mais entradas",
    ),
  ).toBe(false);
});

it("ignores a pending queue page after switching departments", async () => {
  const staleItem = {
    ...item,
    id: nextPassageId,
    caseId: nextCaseId,
    beneficiaryName: "Entrada obsoleta",
  };
  const otherItem = { ...item, beneficiaryName: "Fila de outro setor" };
  let releasePage: ((response: Response) => void) | undefined;
  const pendingPage = new Promise<Response>((resolve) => {
    releasePage = resolve;
  });
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [
          { id: departmentId, name: "Acolhimento" },
          { id: otherDepartmentId, name: "Orientação" },
        ],
      });
    if (url.includes("cursorArrivedAt=")) return pendingPage;
    if (url.includes(`departmentId=${otherDepartmentId}`))
      return queue([otherItem]);
    if (url.includes("/queue?")) return queue([item], true, true, pageCursor);
    return Response.json({ ok: true, services: [] });
  });
  await render();
  await selectDepartment();
  const loadMore = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Carregar mais entradas",
  );
  await act(async () => loadMore?.click());
  await selectDepartment(otherDepartmentId);
  expect(container.textContent).toContain("Fila de outro setor");

  await act(async () => releasePage?.(queue([staleItem])));
  await settle();
  expect(container.textContent).not.toContain("Entrada obsoleta");
  expect(container.textContent).toContain("Fila de outro setor");
});

it("ignores a pending case history after switching departments", async () => {
  const otherItem = {
    ...item,
    id: nextPassageId,
    caseId: nextCaseId,
    beneficiaryName: "Pessoa do outro setor",
  };
  let releaseHistory: ((response: Response) => void) | undefined;
  const pendingHistory = new Promise<Response>((resolve) => {
    releaseHistory = resolve;
  });
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [
          { id: departmentId, name: "Acolhimento" },
          { id: otherDepartmentId, name: "Orientação" },
        ],
      });
    if (url.includes(`/queue/${caseId}?departmentId=`)) return pendingHistory;
    if (url.includes(`departmentId=${otherDepartmentId}`))
      return queue([otherItem]);
    if (url.includes("/queue?")) return queue([item]);
    return Response.json({ ok: true, services: [] });
  });

  await render();
  await selectDepartment();
  const historyButton = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Histórico",
  ) as HTMLButtonElement;
  await act(async () => historyButton.click());
  await selectDepartment(otherDepartmentId);
  expect(container.textContent).toContain("Pessoa do outro setor");

  await act(async () =>
    releaseHistory?.(
      Response.json({
        ok: true,
        case: { id: caseId, beneficiaryName: "Histórico obsoleto" },
        passages: [
          {
            id: passageId,
            serviceName: "Acolhimento",
            status: "completed",
            arrivedAt: "2026-12-14T12:00:00.000Z",
            events: [],
          },
        ],
      }),
    ),
  );
  await settle();

  expect(container.textContent).not.toContain("Histórico: Histórico obsoleto");
  expect(container.textContent).toContain("Pessoa do outro setor");
});

it("marks an inactive service on an existing passage without offering it as a destination", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?"))
      return queue([{ ...item, serviceActive: false }]);
    if (url.includes("/services?") && url.includes("departmentId="))
      return Response.json({
        ok: true,
        canRead: true,
        canManage: true,
        services: [
          {
            id: destinationId,
            name: "Orientação",
            status: "active",
            version: 1,
          },
        ],
      });
    return Response.json({ ok: true });
  });
  await render();
  await selectDepartment();

  expect(container.textContent).toContain("Serviço inativo");
  expect(container.textContent).toContain("Acolhimento");

  const transfer = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Transferir",
  ) as HTMLButtonElement;
  await act(async () => transfer.click());
  const destination = container.querySelector(
    'select[aria-label="Serviço de destino"]',
  ) as HTMLSelectElement;
  expect([...destination.options].map((option) => option.value)).toEqual([
    "",
    destinationId,
  ]);
});

it("marks an ended service-department association without offering it as a destination", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?"))
      return queue([
        {
          ...item,
          serviceActive: true,
          serviceDepartmentActive: false,
        },
      ]);
    if (url.includes("/services?") && url.includes("departmentId="))
      return Response.json({
        ok: true,
        canRead: true,
        canManage: true,
        services: [
          {
            id: destinationId,
            name: "Orientação",
            status: "active",
            version: 1,
          },
        ],
      });
    return Response.json({ ok: true });
  });
  await render();
  await selectDepartment();

  expect(container.textContent).toContain(
    "Vínculo do serviço encerrado (registro existente)",
  );
  expect(container.textContent).not.toContain("Serviço inativo");
  const transfer = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Transferir",
  ) as HTMLButtonElement;
  await act(async () => transfer.click());
  const destination = container.querySelector(
    'select[aria-label="Serviço de destino"]',
  ) as HTMLSelectElement;
  expect([...destination.options].map((option) => option.value)).toEqual([
    "",
    destinationId,
  ]);
});

it("shows queue read-only when manage is denied and clears identity when read is denied", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?")) return queue([item], true, false);
    return Response.json({ ok: true });
  });
  await render();
  await selectDepartment();
  expect(container.textContent).toContain("Maria Silva");
  expect(container.textContent).not.toContain("Chamar");
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?"))
      return Response.json({ ok: false }, { status: 403 });
    return Response.json({ ok: true });
  });
  await act(async () =>
    root.render(
      createElement(QueueBoard, {
        unitId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      }),
    ),
  );
  await settle();
  await selectDepartment();
  expect(container.textContent).not.toContain("Maria Silva");
  expect(container.textContent).toContain("Nenhuma entrada foi exibida");
});

it("shows a clear empty state", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?")) return queue([]);
    return Response.json({ ok: true, services: [] });
  });
  await render();
  await selectDepartment();
  expect(container.textContent).toContain("Não há entradas na fila.");
});

it("refreshes after stale-version and invalid-transition responses", async () => {
  let gets = 0;
  fetchMock.mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?") && init?.method === "GET") {
      gets++;
      return queue([{ ...item, version: gets }]);
    }
    if (init?.method === "PATCH")
      return new Response(null, { status: gets === 1 ? 409 : 422 });
    if (url.includes("/services?"))
      return Response.json({ ok: true, services: [] });
    return Response.json({ ok: true });
  });
  await render();
  await selectDepartment();
  const callButton = () =>
    [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Chamar",
    ) as HTMLButtonElement;
  await act(async () => callButton().click());
  await settle();
  expect(container.textContent).toContain("outra pessoa");
  expect(gets).toBeGreaterThan(1);
  await act(async () => callButton().click());
  await settle();
  expect(container.textContent).toContain("não é válida");
  expect(gets).toBeGreaterThan(2);
  const patchCall = fetchMock.mock.calls.find(
    ([, init]) => init?.method === "PATCH",
  );
  expect(JSON.parse(String(patchCall?.[1]?.body))).toMatchObject({
    action: "call",
    version: expect.any(Number),
    departmentId,
  });
  expect(String(patchCall?.[0])).not.toContain("?");
});

it("requires an active service associated with the selected sector for transfer", async () => {
  await render();
  await selectDepartment();
  const transfer = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Transferir",
  ) as HTMLButtonElement;
  await act(async () => transfer.click());
  const select = container.querySelector(
    'select[aria-label="Serviço de destino"]',
  ) as HTMLSelectElement;
  expect(select.querySelectorAll("option")).toHaveLength(2);
  await act(async () => {
    select.value = destinationId;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const confirm = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Confirmar transferência",
  ) as HTMLButtonElement;
  await act(async () => confirm.click());
  await settle();
  const patchCall = fetchMock.mock.calls.find(
    ([, init]) => init?.method === "PATCH",
  );
  expect(JSON.parse(String(patchCall?.[1]?.body))).toEqual({
    action: "transfer",
    version: 1,
    departmentId,
    destinationServiceId: destinationId,
  });
});

it("creates entries with the selected sector and service", async () => {
  await render();
  await selectDepartment();
  const input = container.querySelector("input") as HTMLInputElement;
  setInputValue(input, "Maria");
  await act(async () => new Promise((resolve) => setTimeout(resolve, 300)));
  const selects = container.querySelectorAll("select");
  await act(async () => {
    (selects[1] as HTMLSelectElement).value = beneficiaryId;
    selects[1].dispatchEvent(new Event("change", { bubbles: true }));
    (selects[2] as HTMLSelectElement).value = serviceId;
    selects[2].dispatchEvent(new Event("change", { bubbles: true }));
  });
  const requestLink = container.querySelector<HTMLAnchorElement>(
    'a[href*="/requests?beneficiaryId="]',
  );
  expect(requestLink?.getAttribute("href")).toBe(
    `/workspace/units/${unitId}/requests?beneficiaryId=${beneficiaryId}`,
  );
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(
    false,
  );
  const form = container.querySelector(
    'form[aria-label="Criar entrada na fila"]',
  ) as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  const call = fetchMock.mock.calls.find(([, init]) => init?.method === "POST");
  expect(JSON.parse(String(call?.[1]?.body))).toEqual({
    beneficiaryId,
    departmentId,
    serviceId,
  });
});

it("keeps the selected entry fields when a 2xx creation is not confirmed", async () => {
  fetchMock.mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?") && init?.method === "GET") return queue();
    if (url.includes("/services?"))
      return Response.json({
        ok: true,
        canRead: true,
        canManage: true,
        services: [
          { id: serviceId, name: "Acolhimento", status: "active", version: 1 },
        ],
      });
    if (url.includes("/beneficiaries?"))
      return Response.json({
        ok: true,
        beneficiaries: [
          { id: beneficiaryId, full_name: "Maria Silva", social_name: null },
        ],
      });
    if (init?.method === "POST")
      return Response.json({ ok: true }, { status: 201 });
    return Response.json({ ok: true });
  });
  await render();
  await selectDepartment();
  setInputValue(container.querySelector("input") as HTMLInputElement, "Maria");
  await act(async () => new Promise((resolve) => setTimeout(resolve, 300)));
  const selects = container.querySelectorAll("select");
  await act(async () => {
    (selects[1] as HTMLSelectElement).value = beneficiaryId;
    selects[1].dispatchEvent(new Event("change", { bubbles: true }));
    (selects[2] as HTMLSelectElement).value = serviceId;
    selects[2].dispatchEvent(new Event("change", { bubbles: true }));
  });
  const form = container.querySelector(
    'form[aria-label="Criar entrada na fila"]',
  ) as HTMLFormElement;
  await act(async () =>
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ),
  );
  await settle();
  expect(container.textContent).toContain("Os dados foram mantidos");
  expect(container.textContent).not.toContain("Entrada criada na fila.");
  const selected = container.querySelectorAll("select");
  expect((selected[1] as HTMLSelectElement).value).toBe(beneficiaryId);
  expect((selected[2] as HTMLSelectElement).value).toBe(serviceId);
});

it("does not report a queue transition from an unconfirmed 2xx response", async () => {
  fetchMock.mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?") && init?.method === "GET") return queue();
    if (init?.method === "PATCH") return Response.json({ ok: true });
    return Response.json({ ok: true, services: [] });
  });
  await render();
  await selectDepartment();
  const callButton = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Chamar",
  ) as HTMLButtonElement;
  await act(async () => callButton.click());
  await settle();
  expect(container.textContent).toContain("Não foi possível confirmar a ação");
  expect(container.textContent).not.toContain("Ação registrada.");
  expect(container.textContent).toContain("Chamar");
});

it("offers only actions valid for the current status", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?")) return queue([{ ...item, status: "called" }]);
    return Response.json({ ok: true, services: [] });
  });
  await render();
  await selectDepartment();
  expect(container.textContent).toContain("Rechamar");
  expect(container.textContent).toContain("Iniciar atendimento");
  expect(container.textContent).toContain("Não compareceu");
  expect(container.textContent).not.toContain("Chamar");
  expect(container.textContent).not.toContain("Finalizar atendimento");
});

it("reads detail from case and renders passage events from the API contract", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/queue/departments"))
      return Response.json({
        ok: true,
        departments: [{ id: departmentId, name: "Acolhimento" }],
      });
    if (url.includes("/queue?")) return queue();
    if (url.includes(`/queue/${caseId}?departmentId=`))
      return Response.json({
        ok: true,
        case: { id: caseId, beneficiaryName: "Maria Silva" },
        passages: [
          {
            id: passageId,
            serviceName: "Acolhimento",
            status: "called",
            arrivedAt: "2026-12-14T12:00:00.000Z",
            events: [
              {
                id: 1,
                type: "recall",
                occurredAt: "2026-12-14T12:02:00.000Z",
              },
              {
                id: 2,
                type: "started",
                occurredAt: "2026-12-14T12:03:00.000Z",
              },
            ],
          },
        ],
      });
    return Response.json({ ok: true, services: [] });
  });
  await render();
  await selectDepartment();
  const historyButton = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Histórico",
  ) as HTMLButtonElement;
  await act(async () => historyButton.click());
  await settle();
  expect(container.textContent).toContain("Histórico: Maria Silva");
  expect(container.textContent).toContain("Rechamada");
  expect(container.textContent).toContain("Atendimento iniciado");
  expect(container.textContent).not.toContain("Evento");
  const historyCall = fetchMock.mock.calls.find(([url]) =>
    String(url).includes(`/queue/${caseId}?departmentId=`),
  );
  expect(String(historyCall?.[0])).toContain(`departmentId=${departmentId}`);
});

it.each([401, 403])(
  "clears visible queue data when history returns %i",
  async (status) => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/queue/departments"))
        return Response.json({
          ok: true,
          departments: [{ id: departmentId, name: "Acolhimento" }],
        });
      if (url.includes("/queue?") && url.includes("departmentId="))
        return queue();
      if (url.includes(`/queue/${caseId}?departmentId=`))
        return Response.json({ ok: false }, { status });
      return Response.json({ ok: true, services: [] });
    });
    await render();
    await selectDepartment();
    expect(container.textContent).toContain("Maria Silva");

    const historyButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Histórico",
    ) as HTMLButtonElement;
    await act(async () => historyButton.click());
    await settle();

    expect(container.textContent).not.toContain("Maria Silva");
    expect(container.textContent).toContain("Nenhuma entrada foi exibida");
  },
);
