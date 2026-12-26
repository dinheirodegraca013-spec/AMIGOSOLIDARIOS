"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Status =
  | "waiting"
  | "called"
  | "in_service"
  | "transferred"
  | "completed"
  | "withdrawn"
  | "cancelled"
  | "no_show";
type QueueItem = {
  id: string;
  caseId: string;
  beneficiaryName: string;
  serviceId: string;
  serviceName: string;
  serviceActive: boolean;
  serviceDepartmentActive: boolean;
  status: Status;
  version: number;
  arrivedAt: string;
};
type Service = {
  id: string;
  name: string;
  status: "active" | "inactive";
  version: number;
};
type Beneficiary = { id: string; fullName: string; socialName: string | null };
type Event = {
  id: number;
  type: string;
  occurredAt: string;
};
type Passage = {
  id: string;
  serviceName: string;
  status: Status;
  arrivedAt: string;
  events: Event[];
};
type CaseHistory = { beneficiaryName: string; passages: Passage[] };
type QueueCursor = { arrivedAt: string; id: string };
type Payload = {
  items: QueueItem[];
  nextCursor: QueueCursor | null;
  canRead: boolean;
  canManage: boolean;
};
type Department = { id: string; name: string };
type State =
  | { kind: "loading" }
  | { kind: "error" }
  | ({ kind: "ready" } & Payload);

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validStatuses = new Set<Status>([
  "waiting",
  "called",
  "in_service",
  "transferred",
  "completed",
  "withdrawn",
  "cancelled",
  "no_show",
]);
function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isDepartment(value: unknown): value is Department {
  return (
    object(value) &&
    typeof value.id === "string" &&
    uuidPattern.test(value.id) &&
    typeof value.name === "string"
  );
}
function isItem(value: unknown): value is QueueItem {
  if (!object(value)) return false;
  return (
    typeof value.caseId === "string" &&
    uuidPattern.test(value.caseId) &&
    typeof value.id === "string" &&
    uuidPattern.test(value.id) &&
    typeof value.beneficiaryName === "string" &&
    typeof value.serviceId === "string" &&
    uuidPattern.test(value.serviceId) &&
    typeof value.serviceName === "string" &&
    typeof value.serviceActive === "boolean" &&
    typeof value.serviceDepartmentActive === "boolean" &&
    typeof value.status === "string" &&
    validStatuses.has(value.status as Status) &&
    Number.isSafeInteger(value.version) &&
    (value.version as number) > 0 &&
    typeof value.arrivedAt === "string" &&
    Number.isFinite(Date.parse(value.arrivedAt))
  );
}
function parsePayload(value: unknown): Payload | null {
  if (
    !object(value) ||
    value.ok !== true ||
    typeof value.canRead !== "boolean" ||
    typeof value.canManage !== "boolean" ||
    !Array.isArray(value.items) ||
    !value.items.every(isItem) ||
    (value.nextCursor !== null &&
      (!object(value.nextCursor) ||
        typeof value.nextCursor.arrivedAt !== "string" ||
        !Number.isFinite(Date.parse(value.nextCursor.arrivedAt)) ||
        typeof value.nextCursor.id !== "string" ||
        !uuidPattern.test(value.nextCursor.id))) ||
    !value.canRead
  )
    return null;
  return {
    items: value.items as QueueItem[],
    nextCursor: value.nextCursor as QueueCursor | null,
    canRead: value.canRead,
    canManage: value.canManage,
  };
}
function parseCreatedQueueEntryId(
  status: number,
  value: unknown,
): string | null {
  if (status !== 201 || !object(value) || value.ok !== true) return null;
  return typeof value.id === "string" && uuidPattern.test(value.id)
    ? value.id.toLowerCase()
    : null;
}
function isQueueTransitionConfirmed(status: number, value: unknown): boolean {
  return (
    status === 200 &&
    object(value) &&
    value.ok === true &&
    typeof value.passageId === "string" &&
    uuidPattern.test(value.passageId) &&
    typeof value.nextPassageId === "string" &&
    uuidPattern.test(value.nextPassageId) &&
    Number.isSafeInteger(value.version) &&
    (value.version as number) > 0
  );
}
async function readQueue(
  unitId: string,
  departmentId: string,
  cursor?: QueueCursor | null,
  signal?: AbortSignal,
): Promise<Payload | null> {
  const params = new URLSearchParams({ departmentId });
  if (cursor) {
    params.set("cursorArrivedAt", cursor.arrivedAt);
    params.set("cursorId", cursor.id);
  }
  const response = await fetch(
    `/api/units/${encodeURIComponent(unitId)}/queue?${params.toString()}`,
    {
      method: "GET",
      mode: "same-origin",
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      signal,
    },
  );
  if (!response.ok) return null;
  try {
    return parsePayload(await response.json());
  } catch {
    return null;
  }
}
function displayName(person: Beneficiary) {
  return person.socialName?.trim() || person.fullName;
}
function allowedActions(status: Status): { action: string; label: string }[] {
  switch (status) {
    case "waiting":
      return [
        { action: "call", label: "Chamar" },
        { action: "withdraw", label: "Registrar desistência" },
        { action: "cancel", label: "Cancelar" },
        { action: "transfer", label: "Transferir" },
      ];
    case "called":
      return [
        { action: "recall", label: "Rechamar" },
        { action: "start_service", label: "Iniciar atendimento" },
        { action: "withdraw", label: "Registrar desistência" },
        { action: "cancel", label: "Cancelar" },
        { action: "no_show", label: "Não compareceu" },
        { action: "transfer", label: "Transferir" },
      ];
    case "in_service":
      return [
        { action: "complete", label: "Finalizar atendimento" },
        { action: "transfer", label: "Transferir" },
      ];
    default:
      return [];
  }
}
const statusLabels: Record<Status, string> = {
  waiting: "Aguardando",
  called: "Chamado",
  in_service: "Em atendimento",
  transferred: "Transferido",
  completed: "Concluído",
  withdrawn: "Desistiu",
  cancelled: "Cancelado",
  no_show: "Não compareceu",
};
const eventLabels: Record<string, string> = {
  called: "Chamado",
  recall: "Rechamada",
  started: "Atendimento iniciado",
  completed: "Atendimento finalizado",
  withdrawn: "Desistência registrada",
  cancelled: "Cancelamento",
  no_show: "Não comparecimento",
  transferred: "Transferência",
};

export function QueueBoard({
  unitId,
  initialBeneficiaryId,
  invalidBeneficiaryLink = false,
}: {
  unitId: string;
  initialBeneficiaryId?: string;
  invalidBeneficiaryLink?: boolean;
}) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentsState, setDepartmentsState] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [departmentId, setDepartmentId] = useState("");
  const departmentIdRef = useRef("");
  departmentIdRef.current = departmentId;
  const [loadingMore, setLoadingMore] = useState(false);
  const [pageError, setPageError] = useState("");
  const pageRequestId = useRef(0);
  const pageController = useRef<AbortController | null>(null);
  const isManageable = state.kind === "ready" && state.canManage;
  const [services, setServices] = useState<Service[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [prefilledBeneficiary, setPrefilledBeneficiary] =
    useState<Beneficiary | null>(null);
  const [query, setQuery] = useState("");
  const [selectedBeneficiary, setSelectedBeneficiary] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [transferFor, setTransferFor] = useState<string | null>(null);
  const [destinationServiceId, setDestinationServiceId] = useState("");
  const [history, setHistory] = useState<{
    caseId: string;
    data: CaseHistory;
  } | null>(null);
  const historyRequestId = useRef(0);
  const historyController = useRef<AbortController | null>(null);
  const clearHistory = useCallback(() => {
    historyRequestId.current += 1;
    historyController.current?.abort();
    historyController.current = null;
    setHistory(null);
  }, []);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const beneficiarySelectionTouched = useRef(false);
  const selectedBeneficiaryIsKnown =
    Boolean(selectedBeneficiary) &&
    beneficiaries.some((person) => person.id === selectedBeneficiary);

  const resetPagination = useCallback(() => {
    pageRequestId.current += 1;
    pageController.current?.abort();
    pageController.current = null;
    setLoadingMore(false);
    setPageError("");
    setState((current) =>
      current.kind === "ready" ? { ...current, nextCursor: null } : current,
    );
  }, []);

  useEffect(() => {
    if (invalidBeneficiaryLink) {
      setNotice("Link de beneficiário inválido. Nenhuma entrada foi criada.");
      return;
    }
    if (!initialBeneficiaryId) return;
    if (!uuidPattern.test(initialBeneficiaryId)) {
      setNotice("Link de beneficiário inválido. Nenhuma entrada foi criada.");
      return;
    }
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch(
          `/api/units/${encodeURIComponent(unitId)}/beneficiaries/${encodeURIComponent(initialBeneficiaryId)}`,
          {
            method: "GET",
            mode: "same-origin",
            credentials: "same-origin",
            cache: "no-store",
            redirect: "error",
            signal: controller.signal,
          },
        );
        const body: unknown = response.ok ? await response.json() : null;
        const row = object(body) && body.ok === true ? body.beneficiary : null;
        if (
          !object(row) ||
          row.id !== initialBeneficiaryId ||
          typeof row.fullName !== "string" ||
          (row.socialName !== null && typeof row.socialName !== "string")
        ) {
          if (!controller.signal.aborted)
            setNotice(
              "Não foi possível validar o beneficiário do link. Nenhuma entrada foi criada.",
            );
          return;
        }
        if (
          !controller.signal.aborted &&
          !beneficiarySelectionTouched.current
        ) {
          const person = {
            id: row.id,
            fullName: row.fullName,
            socialName: row.socialName,
          };
          setPrefilledBeneficiary(person);
          setBeneficiaries((current) =>
            current.some((entry) => entry.id === person.id)
              ? current
              : [person, ...current],
          );
          setSelectedBeneficiary(person.id);
        }
      } catch {
        if (!controller.signal.aborted)
          setNotice(
            "Não foi possível validar o beneficiário do link. Nenhuma entrada foi criada.",
          );
      }
    })();
    return () => controller.abort();
  }, [unitId, initialBeneficiaryId, invalidBeneficiaryLink]);

  const refresh = useCallback(async () => {
    if (!departmentId) return false;
    resetPagination();
    const payload = await readQueue(unitId, departmentId);
    setState(payload ? { kind: "ready", ...payload } : { kind: "error" });
    return Boolean(payload);
  }, [unitId, departmentId, resetPagination]);

  async function loadMore() {
    if (
      state.kind !== "ready" ||
      !state.nextCursor ||
      loadingMore ||
      pageController.current !== null ||
      !departmentId
    )
      return;
    const selectedDepartment = departmentId;
    const requestId = ++pageRequestId.current;
    const controller = new AbortController();
    pageController.current = controller;
    setLoadingMore(true);
    setPageError("");
    try {
      const page = await readQueue(
        unitId,
        selectedDepartment,
        state.nextCursor,
        controller.signal,
      );
      if (
        controller.signal.aborted ||
        requestId !== pageRequestId.current ||
        departmentIdRef.current !== selectedDepartment
      )
        return;
      if (!page) {
        setPageError("Não foi possível carregar mais entradas.");
        return;
      }
      setState((current) => {
        if (current.kind !== "ready") return current;
        const seen = new Set(current.items.map((item) => item.id));
        const appended = page.items.filter((item) => {
          if (seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        });
        return {
          ...current,
          items: [...current.items, ...appended],
          nextCursor: page.nextCursor,
          canRead: page.canRead,
          canManage: page.canManage,
        };
      });
    } catch {
      if (!controller.signal.aborted && requestId === pageRequestId.current)
        setPageError("Não foi possível carregar mais entradas.");
    } finally {
      if (requestId === pageRequestId.current) {
        pageController.current = null;
        setLoadingMore(false);
      }
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    pageRequestId.current += 1;
    pageController.current?.abort();
    pageController.current = null;
    setLoadingMore(false);
    setPageError("");
    setDepartments([]);
    setDepartmentId("");
    departmentIdRef.current = "";
    setServices([]);
    clearHistory();
    setState({ kind: "loading" });
    setDepartmentsState("loading");
    void (async () => {
      try {
        const response = await fetch(
          `/api/units/${encodeURIComponent(unitId)}/queue/departments`,
          {
            method: "GET",
            mode: "same-origin",
            credentials: "same-origin",
            cache: "no-store",
            redirect: "error",
            signal: controller.signal,
          },
        );
        if (!response.ok) {
          if (!controller.signal.aborted) setDepartmentsState("error");
          return;
        }
        const body: unknown = await response.json();
        const rows =
          object(body) && body.ok === true && Array.isArray(body.departments)
            ? body.departments
            : null;
        if (!rows?.every(isDepartment)) {
          if (!controller.signal.aborted) setDepartmentsState("error");
          return;
        }
        if (!controller.signal.aborted) {
          setDepartments(rows);
          setDepartmentsState("ready");
        }
      } catch {
        if (!controller.signal.aborted) setDepartmentsState("error");
      }
    })();
    return () => {
      controller.abort();
      pageRequestId.current += 1;
      pageController.current?.abort();
      pageController.current = null;
      historyRequestId.current += 1;
      historyController.current?.abort();
      historyController.current = null;
    };
  }, [unitId, clearHistory]);
  useEffect(() => {
    if (
      !departmentId ||
      !departments.some((department) => department.id === departmentId)
    ) {
      setState({ kind: "loading" });
      return;
    }
    const controller = new AbortController();
    setState({ kind: "loading" });
    clearHistory();
    void readQueue(unitId, departmentId, null, controller.signal)
      .then((payload) => {
        if (!controller.signal.aborted)
          setState(payload ? { kind: "ready", ...payload } : { kind: "error" });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ kind: "error" });
      });
    return () => controller.abort();
  }, [unitId, departmentId, departments, clearHistory]);
  useEffect(() => {
    if (!isManageable) return;
    const controller = new AbortController();
    async function loadServices() {
      try {
        const response = await fetch(
          `/api/units/${encodeURIComponent(unitId)}/services?departmentId=${encodeURIComponent(departmentId)}`,
          {
            mode: "same-origin",
            credentials: "same-origin",
            cache: "no-store",
            redirect: "error",
            signal: controller.signal,
          },
        );
        if (!response.ok) return;
        const body: unknown = await response.json();
        if (object(body) && body.ok === true && Array.isArray(body.services)) {
          const active = body.services.filter(
            (entry): entry is Service =>
              object(entry) &&
              typeof entry.id === "string" &&
              uuidPattern.test(entry.id) &&
              typeof entry.name === "string" &&
              entry.status === "active" &&
              Number.isSafeInteger(entry.version),
          );
          if (!controller.signal.aborted) setServices(active);
        }
      } catch {
        /* The queue remains read-only if services cannot be loaded. */
      }
    }
    void loadServices();
    return () => controller.abort();
  }, [unitId, departmentId, isManageable]);
  useEffect(() => {
    if (!isManageable || query.trim().length < 3) {
      setBeneficiaries([]);
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      void (async () => {
        try {
          const params = new URLSearchParams({ q: query.trim(), page: "1" });
          const response = await fetch(
            `/api/units/${encodeURIComponent(unitId)}/beneficiaries?${params}`,
            {
              mode: "same-origin",
              credentials: "same-origin",
              cache: "no-store",
              redirect: "error",
              signal: controller.signal,
            },
          );
          if (!response.ok) {
            setBeneficiaries([]);
            return;
          }
          const body: unknown = await response.json();
          const rows =
            object(body) && Array.isArray(body.beneficiaries)
              ? body.beneficiaries
              : [];
          const parsed = rows.flatMap((row): Beneficiary[] =>
            object(row) &&
            typeof row.id === "string" &&
            uuidPattern.test(row.id) &&
            typeof row.full_name === "string" &&
            (row.social_name === null || typeof row.social_name === "string")
              ? [
                  {
                    id: row.id,
                    fullName: row.full_name,
                    socialName: row.social_name,
                  },
                ]
              : [],
          );
          if (!controller.signal.aborted) setBeneficiaries(parsed);
        } catch {
          if (!controller.signal.aborted) setBeneficiaries([]);
        }
      })();
    }, 250);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [unitId, query, isManageable]);

  async function mutate(item: QueueItem, action: string) {
    if (state.kind !== "ready" || !state.canManage || busyRef.current) return;
    if (action === "transfer" && !destinationServiceId) {
      setNotice("Selecione o serviço de destino da mesma unidade.");
      return;
    }
    resetPagination();
    busyRef.current = true;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/queue/${encodeURIComponent(item.caseId)}`,
        {
          method: "PATCH",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            action,
            version: item.version,
            departmentId,
            ...(action === "transfer" ? { destinationServiceId } : {}),
          }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setHistory(null);
        setNotice("Acesso não autorizado. Nenhuma entrada foi exibida.");
        return;
      }
      if (response.status === 409) {
        setNotice(
          "A fila foi atualizada por outra pessoa. Lista atualizada; revise antes de continuar.",
        );
        await refresh();
        return;
      }
      if (response.status === 422) {
        setNotice("Essa ação não é válida para o estado atual da entrada.");
        await refresh();
        return;
      }
      if (!response.ok) {
        setNotice("Não foi possível registrar a ação.");
        return;
      }
      const transition = await response.json().catch(() => null);
      if (!isQueueTransitionConfirmed(response.status, transition)) {
        setNotice(
          "Não foi possível confirmar a ação. Revise o estado atual da fila.",
        );
        await refresh();
        return;
      }
      setTransferFor(null);
      setDestinationServiceId("");
      setNotice("Ação registrada.");
      await refresh();
    } catch {
      setNotice("Não foi possível registrar a ação.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function createEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      state.kind !== "ready" ||
      !state.canManage ||
      !selectedBeneficiary ||
      !serviceId ||
      busyRef.current
    )
      return;
    resetPagination();
    busyRef.current = true;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/queue`,
        {
          method: "POST",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            beneficiaryId: selectedBeneficiary,
            departmentId,
            serviceId,
          }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setNotice("Acesso não autorizado. Nenhuma entrada foi exibida.");
        return;
      }
      if (!response.ok) {
        setNotice("Não foi possível criar a entrada.");
        return;
      }
      const createdId = parseCreatedQueueEntryId(
        response.status,
        await response.json().catch(() => null),
      );
      if (!createdId) {
        setNotice(
          "Não foi possível confirmar a entrada. Os dados foram mantidos.",
        );
        return;
      }
      setSelectedBeneficiary("");
      setQuery("");
      setServiceId("");
      setNotice("Entrada criada na fila.");
      await refresh();
    } catch {
      setNotice("Não foi possível criar a entrada.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function showHistory(caseId: string) {
    const selectedDepartment = departmentId;
    const requestId = ++historyRequestId.current;
    historyController.current?.abort();
    const controller = new AbortController();
    historyController.current = controller;
    setHistory(null);

    function isCurrentRequest() {
      return (
        !controller.signal.aborted &&
        requestId === historyRequestId.current &&
        departmentIdRef.current === selectedDepartment
      );
    }

    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/queue/${encodeURIComponent(caseId)}?departmentId=${encodeURIComponent(selectedDepartment)}`,
        {
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          signal: controller.signal,
        },
      );
      if (!isCurrentRequest()) return;
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setHistory(null);
        setNotice("Acesso não autorizado. Nenhuma entrada foi exibida.");
        return;
      }
      if (!response.ok) {
        setHistory(null);
        setNotice("Não foi possível consultar o histórico.");
        return;
      }
      const body: unknown = await response.json();
      if (!isCurrentRequest()) return;
      if (
        !object(body) ||
        body.ok !== true ||
        !object(body.case) ||
        typeof body.case.beneficiaryName !== "string" ||
        !Array.isArray(body.passages) ||
        !body.passages.every(
          (passage) =>
            object(passage) &&
            typeof passage.id === "string" &&
            uuidPattern.test(passage.id) &&
            typeof passage.serviceName === "string" &&
            typeof passage.status === "string" &&
            validStatuses.has(passage.status as Status) &&
            typeof passage.arrivedAt === "string" &&
            Number.isFinite(Date.parse(passage.arrivedAt)) &&
            Array.isArray(passage.events) &&
            passage.events.every(
              (event) =>
                object(event) &&
                Number.isSafeInteger(event.id) &&
                typeof event.type === "string" &&
                typeof event.occurredAt === "string" &&
                Number.isFinite(Date.parse(event.occurredAt)),
            ),
        )
      ) {
        setHistory(null);
        setNotice("Não foi possível consultar o histórico.");
        return;
      }
      setHistory({
        caseId,
        data: {
          beneficiaryName: body.case.beneficiaryName,
          passages: body.passages as Passage[],
        },
      });
    } catch {
      if (isCurrentRequest()) {
        setHistory(null);
        setNotice("Não foi possível consultar o histórico.");
      }
    } finally {
      if (requestId === historyRequestId.current)
        historyController.current = null;
    }
  }

  function startTransfer(caseId: string) {
    setTransferFor(caseId);
    setDestinationServiceId("");
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 border-b border-slate-200 pb-5">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">
          Amigos Solidários · SIGS
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          Fila de atendimento
        </h1>
        <p className="mt-2 text-base leading-7 text-slate-700">
          Candidato local não homologado. Esta tela não contém dados clínicos.
        </p>
      </header>
      <p role="status" aria-live="polite" className="mb-4">
        {notice}
      </p>
      {departmentsState === "loading" ? (
        <p role="status" className="rounded-xl border p-5">
          Carregando setores autorizados…
        </p>
      ) : departmentsState === "error" ? (
        <section
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        >
          <h2 className="font-semibold">Setores indisponíveis</h2>
          <p className="mt-2">
            Não foi possível validar seus setores autorizados. Nenhuma entrada
            foi exibida.
          </p>
        </section>
      ) : departments.length === 0 ? (
        <p role="status" className="rounded-xl border p-5">
          Você não tem setores ativos autorizados para consultar.
        </p>
      ) : (
        <>
          <label className="mb-5 block max-w-xl text-sm font-medium">
            Setor autorizado
            <select
              aria-label="Setor autorizado"
              className="mt-1 min-h-11 w-full rounded-lg border px-3"
              value={departmentId}
              onChange={(event) => {
                resetPagination();
                clearHistory();
                departmentIdRef.current = event.target.value;
                setDepartmentId(event.target.value);
                setState({ kind: "loading" });
                setServices([]);
                setTransferFor(null);
              }}
            >
              <option value="">Selecione um setor</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>
          {!departmentId ? (
            <p role="status" className="rounded-xl border p-5">
              Selecione um setor autorizado para consultar a fila.
            </p>
          ) : state.kind === "loading" ? (
            <p role="status" className="rounded-xl border p-5">
              Carregando fila…
            </p>
          ) : state.kind === "error" ? (
            <section
              role="alert"
              className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
            >
              <h2 className="font-semibold">Fila indisponível</h2>
              <p className="mt-2">
                Sua sessão ou autorização pode ter expirado. Nenhuma entrada foi
                exibida.
              </p>
            </section>
          ) : !state.canRead ? (
            <p role="status" className="rounded-xl border p-5">
              Você não tem autorização para consultar esta fila.
            </p>
          ) : (
            <>
              {state.canManage ? (
                <form
                  onSubmit={createEntry}
                  aria-label="Criar entrada na fila"
                  className="mb-6 rounded-xl border bg-white p-5"
                >
                  <h2 className="text-lg font-semibold">Entrada espontânea</h2>
                  <label className="mt-3 block text-sm font-medium">
                    Buscar beneficiário (mínimo de 3 caracteres)
                    <input
                      className="mt-1 min-h-11 w-full rounded-lg border px-3"
                      value={query}
                      onChange={(event) => {
                        beneficiarySelectionTouched.current = true;
                        setQuery(event.target.value);
                        setBeneficiaries([]);
                        setSelectedBeneficiary("");
                      }}
                      disabled={busy}
                    />
                  </label>
                  {(query.trim().length >= 3
                    ? beneficiaries
                    : prefilledBeneficiary
                      ? [prefilledBeneficiary]
                      : beneficiaries
                  ).length ? (
                    <label className="mt-3 block text-sm font-medium">
                      Beneficiário
                      <select
                        className="mt-1 min-h-11 w-full rounded-lg border px-3"
                        value={selectedBeneficiary}
                        onChange={(event) => {
                          beneficiarySelectionTouched.current = true;
                          setSelectedBeneficiary(event.target.value);
                        }}
                      >
                        <option value="">Selecione</option>
                        {(query.trim().length >= 3
                          ? beneficiaries
                          : prefilledBeneficiary
                            ? [prefilledBeneficiary]
                            : beneficiaries
                        ).map((person) => (
                          <option key={person.id} value={person.id}>
                            {displayName(person)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                  <label className="mt-3 block text-sm font-medium">
                    Serviço
                    <select
                      className="mt-1 min-h-11 w-full rounded-lg border px-3"
                      value={serviceId}
                      onChange={(event) => setServiceId(event.target.value)}
                    >
                      <option value="">Selecione</option>
                      {services.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="mt-4 min-h-10 rounded-lg bg-emerald-800 px-4 text-white disabled:opacity-60"
                    type="submit"
                    disabled={busy || !selectedBeneficiary || !serviceId}
                  >
                    Adicionar à fila
                  </button>
                  {state.kind === "ready" &&
                    state.canManage &&
                    selectedBeneficiaryIsKnown && (
                      <a
                        className="ml-3 inline-block underline"
                        href={`/workspace/units/${encodeURIComponent(unitId)}/requests?beneficiaryId=${encodeURIComponent(selectedBeneficiary)}`}
                      >
                        Registrar solicitação
                      </a>
                    )}
                </form>
              ) : null}
              <section aria-label="Entradas da fila">
                <h2 className="mb-3 text-xl font-semibold">Entradas</h2>
                {state.items.length === 0 ? (
                  <p role="status" className="rounded-xl border p-5">
                    Não há entradas na fila.
                  </p>
                ) : (
                  <ul className="grid gap-3">
                    {state.items.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border bg-white p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">
                              {item.beneficiaryName}
                            </h3>
                            <p className="text-sm text-slate-700">
                              {item.serviceName}
                              {!item.serviceActive ? (
                                <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-amber-950">
                                  Serviço inativo (registro existente)
                                </span>
                              ) : !item.serviceDepartmentActive ? (
                                <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-amber-950">
                                  Vínculo do serviço encerrado (registro
                                  existente)
                                </span>
                              ) : null}{" "}
                              · {statusLabels[item.status]}
                            </p>
                            <p className="text-sm text-slate-600">
                              Chegada:{" "}
                              <time dateTime={item.arrivedAt}>
                                {new Date(item.arrivedAt).toLocaleString(
                                  "pt-BR",
                                )}
                              </time>
                            </p>
                          </div>
                          <button
                            type="button"
                            className="min-h-9 rounded-lg border px-3"
                            onClick={() => void showHistory(item.caseId)}
                          >
                            Histórico
                          </button>
                        </div>
                        {state.canManage ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {allowedActions(item.status).map(
                              ({ action, label }) =>
                                action === "transfer" &&
                                transferFor === item.caseId ? (
                                  <span
                                    key={action}
                                    className="flex flex-wrap items-center gap-2"
                                  >
                                    <select
                                      aria-label="Serviço de destino"
                                      className="min-h-10 rounded-lg border px-2"
                                      value={destinationServiceId}
                                      onChange={(event) =>
                                        setDestinationServiceId(
                                          event.target.value,
                                        )
                                      }
                                    >
                                      <option value="">Destino</option>
                                      {services
                                        .filter(
                                          (service) =>
                                            service.id !== item.serviceId,
                                        )
                                        .map((service) => (
                                          <option
                                            key={service.id}
                                            value={service.id}
                                          >
                                            {service.name}
                                          </option>
                                        ))}
                                    </select>
                                    <button
                                      type="button"
                                      className="min-h-10 rounded-lg bg-emerald-800 px-3 text-white disabled:opacity-60"
                                      disabled={busy || !destinationServiceId}
                                      onClick={() => void mutate(item, action)}
                                    >
                                      Confirmar transferência
                                    </button>
                                    <button
                                      type="button"
                                      className="min-h-10 rounded-lg border px-3"
                                      onClick={() => setTransferFor(null)}
                                    >
                                      Voltar
                                    </button>
                                  </span>
                                ) : (
                                  <button
                                    key={action}
                                    type="button"
                                    className="min-h-10 rounded-lg border border-emerald-800 px-3 text-emerald-900 disabled:opacity-60"
                                    disabled={busy}
                                    onClick={() => {
                                      if (action === "transfer")
                                        startTransfer(item.caseId);
                                      else void mutate(item, action);
                                    }}
                                  >
                                    {label}
                                  </button>
                                ),
                            )}
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
                {pageError ? (
                  <p className="mt-3 text-sm text-red-700" role="alert">
                    {pageError}
                  </p>
                ) : null}
                {state.nextCursor ? (
                  <button
                    className="mt-4 min-h-10 rounded-lg border border-emerald-800 px-4 font-medium text-emerald-900 disabled:opacity-60"
                    type="button"
                    disabled={loadingMore || busy}
                    onClick={() => void loadMore()}
                  >
                    {loadingMore ? "Carregando…" : "Carregar mais entradas"}
                  </button>
                ) : null}
              </section>
              {history ? (
                <section
                  aria-label="Histórico de passagens"
                  className="mt-6 rounded-xl border bg-slate-50 p-5"
                >
                  <div className="flex justify-between gap-3">
                    <h2 className="text-lg font-semibold">
                      Histórico: {history.data.beneficiaryName}
                    </h2>
                    <button
                      type="button"
                      className="min-h-9 rounded-lg border px-3"
                      onClick={clearHistory}
                    >
                      Fechar
                    </button>
                  </div>
                  <ol className="mt-3 grid gap-3">
                    {history.data.passages.map((passage) => (
                      <li
                        key={passage.id}
                        className="rounded-lg border bg-white p-3"
                      >
                        <p className="font-medium">
                          {passage.serviceName} · {statusLabels[passage.status]}
                        </p>
                        <p className="text-sm text-slate-600">
                          Chegada:{" "}
                          {new Date(passage.arrivedAt).toLocaleString("pt-BR")}
                        </p>
                        <ul className="mt-2 grid gap-1 text-sm">
                          {passage.events.map((event) => (
                            <li key={event.id}>
                              {eventLabels[event.type] ?? "Evento"} ·{" "}
                              {new Date(event.occurredAt).toLocaleString(
                                "pt-BR",
                              )}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}
            </>
          )}
        </>
      )}
    </main>
  );
}
