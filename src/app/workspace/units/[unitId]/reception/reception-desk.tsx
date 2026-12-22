"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getReceptionFormDefinition,
  type ReceptionFormId,
  receptionFormDefinitions,
} from "../../../../../lib/reception/form-definitions";

type Beneficiary = { id: string; fullName: string; socialName: string | null };
type SearchMode = "name" | "cpf" | "phone" | "id";
type Visit = {
  id: string;
  beneficiaryId: string;
  beneficiaryName: string;
  checkedInAt: string;
  checkedOutAt: string | null;
  version: number;
};
type VisitView = "open" | "history";
type VisitPage = { visits: Visit[]; nextPage: number | null };
const formDescriptions: Partial<Record<ReceptionFormId, string>> = {
  F01: "atendimento institucional",
  F02: "atendimento com Márcia",
};
const beneficiarySearchError =
  "Busca de cadastros indisponível para esta unidade.";
const restrictedFieldAccessApproved = false;
const restrictedIdentitySearchApproved = false;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parseBeneficiaries(value: unknown): Beneficiary[] | null {
  if (
    !object(value) ||
    value.ok !== true ||
    !Array.isArray(value.beneficiaries)
  )
    return null;
  const items = value.beneficiaries;
  return items.every(
    (item) =>
      object(item) &&
      typeof item.id === "string" &&
      uuidPattern.test(item.id) &&
      typeof item.fullName === "string" &&
      (item.socialName === null || typeof item.socialName === "string"),
  )
    ? (items as Beneficiary[])
    : null;
}
function parseBeneficiary(
  value: unknown,
  expectedId: string,
): Beneficiary | null {
  if (
    !object(value) ||
    value.ok !== true ||
    !object(value.beneficiary) ||
    value.beneficiary.id !== expectedId ||
    typeof value.beneficiary.fullName !== "string" ||
    (value.beneficiary.socialName !== null &&
      typeof value.beneficiary.socialName !== "string")
  )
    return null;
  return value.beneficiary as Beneficiary;
}

function parseCreatedVisitId(status: number, value: unknown): string | null {
  if (status !== 201 || !object(value) || value.ok !== true) return null;
  return typeof value.id === "string" && uuidPattern.test(value.id)
    ? value.id.toLowerCase()
    : null;
}
function parseVisits(value: unknown): VisitPage | null {
  if (
    !object(value) ||
    value.ok !== true ||
    !Array.isArray(value.visits) ||
    (value.nextPage !== null &&
      (!Number.isSafeInteger(value.nextPage) || (value.nextPage as number) < 2))
  )
    return null;
  return value.visits.every(
    (item) =>
      object(item) &&
      typeof item.id === "string" &&
      uuidPattern.test(item.id) &&
      typeof item.beneficiaryId === "string" &&
      uuidPattern.test(item.beneficiaryId) &&
      typeof item.beneficiaryName === "string" &&
      typeof item.checkedInAt === "string" &&
      (item.checkedOutAt === null || typeof item.checkedOutAt === "string") &&
      Number.isSafeInteger(item.version),
  )
    ? {
        visits: value.visits as Visit[],
        nextPage: value.nextPage as number | null,
      }
    : null;
}

export function ReceptionDesk({
  unitId,
  initialBeneficiaryId,
}: {
  unitId: string;
  initialBeneficiaryId?: string;
}) {
  const [query, setQuery] = useState("");
  const [searchMode, setSearchMode] = useState<SearchMode>("name");
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [checkedInBeneficiaryId, setCheckedInBeneficiaryId] = useState("");
  const [formId, setFormId] = useState<ReceptionFormId | "">("");
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [formStatus, setFormStatus] = useState("");
  const [visits, setVisits] = useState<Visit[]>([]);
  const [nextVisitsPage, setNextVisitsPage] = useState<number | null>(null);
  const [visitView, setVisitView] = useState<VisitView>("open");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const checkInRef = useRef(false);
  const selectedForm = formId ? getReceptionFormDefinition(formId) : null;
  const selectedBeneficiary = beneficiaries.find(
    (person) => person.id === selectedId,
  );
  const fieldsToRender =
    selectedForm?.fields.filter(
      (field) =>
        field.visibleByDefault &&
        (!field.requiresApprovedAccess || restrictedFieldAccessApproved),
    ) ?? [];
  const restrictedFieldsOmitted = Boolean(
    selectedForm?.fields.some((field) => field.requiresApprovedAccess) &&
      !restrictedFieldAccessApproved,
  );

  const refreshVisits = useCallback(
    async (view: VisitView = "open", page = 1) => {
      const url = new URL(
        `/api/units/${unitId}/reception`,
        window.location.origin,
      );
      if (view === "history") url.searchParams.set("view", "history");
      if (page > 1) url.searchParams.set("page", String(page));
      const response = await fetch(url.toString(), {
        cache: "no-store",
      });
      if (response.status === 401 || response.status === 403) {
        setVisits([]);
        setNextVisitsPage(null);
        throw new Error("Acesso às visitas não autorizado.");
      }
      const payload: unknown = await response.json().catch(() => null);
      const parsed = response.ok ? parseVisits(payload) : null;
      if (!parsed)
        throw new Error("Não foi possível carregar as visitas autorizadas.");
      return parsed;
    },
    [unitId],
  );

  useEffect(() => {
    let active = true;
    setVisits([]);
    setNextVisitsPage(null);
    void refreshVisits(visitView)
      .then((parsed) => {
        if (active) {
          setVisits(parsed.visits);
          setNextVisitsPage(parsed.nextPage);
        }
      })
      .catch(() => {
        if (active)
          setError("Não foi possível carregar as visitas autorizadas.");
      });
    return () => {
      active = false;
    };
  }, [refreshVisits, visitView]);
  useEffect(() => {
    if (!initialBeneficiaryId || !uuidPattern.test(initialBeneficiaryId))
      return;
    let active = true;
    void fetch(`/api/units/${unitId}/beneficiaries/${initialBeneficiaryId}`, {
      cache: "no-store",
    })
      .then(async (response) => ({
        response,
        payload: await response.json().catch(() => null),
      }))
      .then(({ response, payload }) => {
        const beneficiary = response.ok
          ? parseBeneficiary(payload, initialBeneficiaryId)
          : null;
        if (!active) return;
        if (!beneficiary) {
          setError(
            "Cadastro não autorizado ou indisponível para esta unidade.",
          );
          return;
        }
        setBeneficiaries([beneficiary]);
        setSelectedId(beneficiary.id);
      })
      .catch(() => {
        if (active)
          setError(
            "Cadastro não autorizado ou indisponível para esta unidade.",
          );
      });
    return () => {
      active = false;
    };
  }, [initialBeneficiaryId, unitId]);
  useEffect(() => {
    const q = query.trim();
    if (searchMode === "name" && Array.from(q).length < 3) {
      setBeneficiaries([]);
      setSelectedId("");
      setError((current) =>
        current === beneficiarySearchError ? "" : current,
      );
      return;
    }
    if (searchMode !== "name" && q.length === 0) {
      setBeneficiaries([]);
      setSelectedId("");
      setError((current) =>
        current === beneficiarySearchError ? "" : current,
      );
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      void fetch(
        `/api/units/${unitId}/beneficiaries?mode=${searchMode}&q=${encodeURIComponent(q)}`,
        { cache: "no-store" },
      )
        .then(async (response) => ({
          response,
          payload: await response.json().catch(() => null),
        }))
        .then(({ response, payload }) => {
          const parsed = response.ok ? parseBeneficiaries(payload) : null;
          if (!active) return;
          if (!parsed) {
            setBeneficiaries([]);
            setError(beneficiarySearchError);
            return;
          }
          setError("");
          setBeneficiaries(parsed);
          setSelectedId("");
        })
        .catch(() => {
          if (active) setError(beneficiarySearchError);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, searchMode, unitId]);

  async function checkIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!uuidPattern.test(selectedId) || checkInRef.current) return;
    const beneficiaryId = selectedId;
    checkInRef.current = true;
    setBusy(true);
    setError("");
    setCheckedInBeneficiaryId("");
    try {
      const response = await fetch(`/api/units/${unitId}/reception`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ beneficiaryId }),
      });
      if (response.status === 401 || response.status === 403) {
        setBeneficiaries([]);
        setSelectedId("");
        setQuery("");
        setFormId("");
        setFormValues({});
        setFormStatus("");
        throw new Error("Check-in não autorizado ou indisponível.");
      }
      const createdVisitId = parseCreatedVisitId(
        response.status,
        await response.json().catch(() => null),
      );
      if (!response.ok || !createdVisitId) {
        setError(
          "Não foi possível confirmar o check-in. Os dados foram mantidos.",
        );
        return;
      }
      setCheckedInBeneficiaryId(beneficiaryId);
      setSelectedId("");
      setQuery("");
      setBeneficiaries([]);
      setFormId("");
      setFormValues({});
      setFormStatus("");
      try {
        if (visitView === "open") {
          const firstPage = await refreshVisits("open");
          setVisits(firstPage.visits);
          setNextVisitsPage(firstPage.nextPage);
        } else {
          setVisitView("open");
        }
      } catch {
        setError(
          "Check-in registrado, mas não foi possível atualizar a lista de visitas.",
        );
      }
    } catch {
      setError("Check-in não autorizado ou indisponível.");
    } finally {
      checkInRef.current = false;
      setBusy(false);
    }
  }

  async function createRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormStatus(
      "Prévia somente: o envio e o armazenamento deste formulário estão bloqueados até a homologação institucional.",
    );
  }

  async function checkOut(visitId: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/units/${unitId}/reception/${visitId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        },
      );
      if (response.status === 401 || response.status === 403) {
        setVisits([]);
        setNextVisitsPage(null);
        throw new Error("Acesso às visitas não autorizado.");
      }
      if (!response.ok)
        throw new Error("Check-out não autorizado ou indisponível.");
      const firstPage = await refreshVisits();
      setVisits(firstPage.visits);
      setNextVisitsPage(firstPage.nextPage);
    } catch {
      setError("Check-out não autorizado ou indisponível.");
    } finally {
      setBusy(false);
    }
  }

  async function loadMoreVisits() {
    if (nextVisitsPage === null || busy) return;
    const view = visitView;
    setBusy(true);
    setError("");
    try {
      const page = await refreshVisits(view, nextVisitsPage);
      setVisits((current) => [...current, ...page.visits]);
      setNextVisitsPage(page.nextPage);
    } catch {
      setError("Não foi possível carregar mais visitas autorizadas.");
    } finally {
      setBusy(false);
    }
  }

  async function reloadVisits() {
    setBusy(true);
    setError("");
    try {
      const firstPage = await refreshVisits(visitView);
      setVisits(firstPage.visits);
      setNextVisitsPage(firstPage.nextPage);
    } catch {
      setError("Não foi possível atualizar as visitas autorizadas.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Recepção</h1>
        <p className="mt-2 text-sm text-slate-600">
          Registre check-in e check-out da unidade selecionada.
        </p>
      </header>
      <section
        aria-labelledby="check-in-heading"
        className="rounded-lg border border-slate-200 p-4"
      >
        <h2 id="check-in-heading" className="text-lg font-medium">
          Novo check-in
        </h2>
        <form className="mt-4 space-y-3" onSubmit={checkIn}>
          <label
            className="block text-sm font-medium"
            htmlFor="beneficiary-search-mode"
          >
            Tipo de pesquisa
          </label>
          <select
            id="beneficiary-search-mode"
            className="w-full rounded border border-slate-300 p-2"
            value={searchMode}
            onChange={(event) => {
              setSearchMode(event.target.value as SearchMode);
              setQuery("");
              setBeneficiaries([]);
              setSelectedId("");
            }}
          >
            <option value="name">Nome</option>
            {restrictedIdentitySearchApproved ? (
              <>
                <option value="cpf">CPF exato</option>
                <option value="phone">Telefone exato</option>
              </>
            ) : null}
            <option value="id">Número interno</option>
          </select>
          {!restrictedIdentitySearchApproved ? (
            <span className="block text-xs text-muted-foreground">
              Busca por CPF e telefone indisponível até aprovação institucional.
            </span>
          ) : null}
          <label
            className="block text-sm font-medium"
            htmlFor="beneficiary-search"
          >
            Localizar cadastro institucional
          </label>
          <input
            id="beneficiary-search"
            className="w-full rounded border border-slate-300 p-2"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setBeneficiaries([]);
              setSelectedId("");
              setFormId("");
              setFormValues({});
              setFormStatus("");
            }}
            placeholder={
              searchMode === "name"
                ? "Digite pelo menos três caracteres"
                : "Digite o identificador exato"
            }
          />
          {query && (
            <button
              className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              onClick={() => setQuery("")}
              type="button"
            >
              Limpar pesquisa
            </button>
          )}
          <label
            className="block text-sm font-medium"
            htmlFor="beneficiary-choice"
          >
            Beneficiário
          </label>
          <select
            id="beneficiary-choice"
            className="w-full rounded border border-slate-300 p-2"
            value={selectedId}
            onChange={(event) => {
              setSelectedId(event.target.value);
              setFormId("");
              setFormValues({});
              setFormStatus("");
            }}
            required
          >
            <option value="">Selecione um cadastro encontrado</option>
            {beneficiaries.map((beneficiary) => (
              <option key={beneficiary.id} value={beneficiary.id}>
                {beneficiary.socialName || beneficiary.fullName}
              </option>
            ))}
          </select>
          <button
            className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
            type="submit"
            disabled={busy || !selectedId}
          >
            Registrar check-in
          </button>
        </form>
      </section>
      {checkedInBeneficiaryId ? (
        <p
          className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-950"
          role="status"
        >
          Check-in registrado. Você pode abrir a fila para escolher setor e
          serviço; nenhuma entrada na fila será criada automaticamente.{" "}
          <a
            className="font-medium underline"
            href={`/workspace/units/${encodeURIComponent(unitId)}/queue?beneficiaryId=${encodeURIComponent(checkedInBeneficiaryId)}`}
          >
            Abrir fila de atendimento
          </a>
        </p>
      ) : null}
      {selectedId ? (
        <section
          aria-labelledby="official-form-heading"
          className="rounded-lg border border-slate-200 p-4"
        >
          <h2 id="official-form-heading" className="text-lg font-medium">
            Formulários oficiais F01–F08
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            A pessoa é vinculada ao cadastro central. Campos cadastrais não são
            duplicados na solicitação e ficam indisponíveis até existir um fluxo
            central de alteração com auditoria aprovada. A data é gerada pelo
            servidor; CPF, RG e Cartão SUS seguem bloqueados.
          </p>
          <p
            className="mt-2 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
            role="note"
          >
            Prévia candidata. Nenhuma solicitação será enviada ou armazenada até
            a homologação institucional.
          </p>
          <label
            className="mt-4 block text-sm font-medium"
            htmlFor="official-form-choice"
          >
            Formulário
          </label>
          <select
            id="official-form-choice"
            aria-label="Formulário oficial"
            className="mt-1 w-full rounded border border-slate-300 p-2"
            value={formId}
            onChange={(event) => {
              setFormId(event.target.value as ReceptionFormId | "");
              setFormValues({});
              setFormStatus("");
            }}
          >
            <option value="">Selecione F01–F08</option>
            {receptionFormDefinitions.map((form) => (
              <option key={form.id} value={form.id}>
                {form.id} — {form.name}
                {formDescriptions[form.id]
                  ? ` (${formDescriptions[form.id]})`
                  : ""}
              </option>
            ))}
          </select>
          {selectedForm ? (
            <form className="mt-4 space-y-3" onSubmit={createRequest}>
              <p className="text-sm text-slate-700">
                {selectedForm.id} — {selectedForm.name}
                {formDescriptions[selectedForm.id]
                  ? ` (${formDescriptions[selectedForm.id]})`
                  : ""}
              </p>
              {fieldsToRender.map((field) =>
                field.serverGenerated ? (
                  <p key={field.id} className="text-sm text-slate-700">
                    {field.label}: gerada pelo servidor quando a integração
                    estiver disponível.
                  </p>
                ) : (
                  <div key={field.id}>
                    <label
                      className="block text-sm font-medium"
                      htmlFor={`${selectedForm.id}-${field.id}`}
                    >
                      {field.label}
                    </label>
                    {field.id === "fullName" ? (
                      <input
                        id={`${selectedForm.id}-${field.id}`}
                        name={field.id}
                        className="mt-1 w-full rounded border border-slate-300 bg-slate-100 p-2"
                        value={
                          selectedBeneficiary?.socialName ||
                          selectedBeneficiary?.fullName ||
                          "Beneficiário selecionado"
                        }
                        readOnly
                      />
                    ) : field.id === "referral" ||
                      field.id === "equipmentRequested" ? (
                      <input
                        className="mt-1 w-full rounded border border-slate-300 p-2"
                        id={`${selectedForm.id}-${field.id}`}
                        name={field.id}
                        type="text"
                        value={formValues[field.id] ?? ""}
                        onChange={(event) => {
                          setFormValues((values) => ({
                            ...values,
                            [field.id]: event.target.value,
                          }));
                          setFormStatus("");
                        }}
                        autoComplete="off"
                      />
                    ) : (
                      <p className="mt-1 text-sm text-slate-600">
                        Dado do cadastro central; alteração não disponível neste
                        fluxo.
                      </p>
                    )}
                  </div>
                ),
              )}
              {restrictedFieldsOmitted ? (
                <p className="text-sm text-slate-600">
                  Alguns campos deste formulário estão ocultos até existir
                  autorização específica para esse acesso.
                </p>
              ) : null}
              <button
                className="rounded border border-slate-400 px-4 py-2 disabled:opacity-50"
                type="submit"
                disabled
              >
                Envio bloqueado até homologação
              </button>
              {formStatus ? (
                <p role="status" className="text-sm text-slate-700">
                  {formStatus}
                </p>
              ) : null}
            </form>
          ) : null}
        </section>
      ) : null}
      <section
        aria-labelledby="open-visits-heading"
        className="rounded-lg border border-slate-200 p-4"
      >
        <h2 id="open-visits-heading" className="text-lg font-medium">
          {visitView === "open"
            ? "Visitas sem check-out"
            : "Histórico de visitas"}
        </h2>
        <fieldset className="mt-3 flex gap-2">
          <legend className="sr-only">Exibição das visitas</legend>
          <button
            className="rounded border border-slate-400 px-3 py-2 disabled:opacity-60"
            type="button"
            aria-pressed={visitView === "open"}
            disabled={busy || visitView === "open"}
            onClick={() => setVisitView("open")}
          >
            Em andamento
          </button>
          <button
            className="rounded border border-slate-400 px-3 py-2 disabled:opacity-60"
            type="button"
            aria-pressed={visitView === "history"}
            disabled={busy || visitView === "history"}
            onClick={() => setVisitView("history")}
          >
            Encerradas
          </button>
        </fieldset>
        <button
          className="mt-3 rounded border border-slate-400 px-3 py-2 disabled:opacity-50"
          type="button"
          disabled={busy}
          onClick={() => void reloadVisits()}
        >
          Atualizar visitas
        </button>
        {visits.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">
            {visitView === "open"
              ? "Nenhuma visita aberta visível nesta unidade."
              : "Nenhuma visita encerrada visível nesta unidade."}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-200">
            {visits.map((visit) => (
              <li
                key={visit.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span>
                  {visit.beneficiaryName} · Entrada:{" "}
                  {new Date(visit.checkedInAt).toLocaleString()}
                  {visitView === "history" && visit.checkedOutAt
                    ? ` · Saída: ${new Date(visit.checkedOutAt).toLocaleString()}`
                    : null}
                </span>
                {visitView === "open" ? (
                  <button
                    className="rounded border border-slate-400 px-3 py-2 disabled:opacity-50"
                    type="button"
                    disabled={busy}
                    onClick={() => void checkOut(visit.id)}
                  >
                    Registrar check-out
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {nextVisitsPage !== null ? (
          <button
            className="mt-3 rounded border border-slate-400 px-3 py-2 disabled:opacity-50"
            type="button"
            disabled={busy}
            onClick={() => void loadMoreVisits()}
          >
            {busy ? "Carregando…" : "Carregar mais visitas"}
          </button>
        ) : null}
      </section>
      <p className="text-sm text-slate-600">
        Exceções de saída esquecida, desistência, visita interrompida, saída sem
        atendimento e correção de horário aguardam regras e alçadas homologadas.
        Uma visita sem saída permanece aberta, sem horário estimado.
      </p>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </main>
  );
}
