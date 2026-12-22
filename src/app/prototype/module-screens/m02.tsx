"use client";

import {
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { PrototypeModule, PrototypeRecord } from "@/lib/prototype/types";

type CatalogTab = "Catálogos" | "Serviços e setores" | "Parâmetros" | "Versões";
type ReviewFilter = "Todos" | "Candidato" | "Pendente";

const tabs: CatalogTab[] = [
  "Catálogos",
  "Serviços e setores",
  "Parâmetros",
  "Versões",
];

const parameterGuidance: Readonly<Record<string, readonly string[]>> = {
  "Calendário e fuso IANA": [
    "Calendário institucional aplicável ao escopo escolhido",
    "Fuso horário IANA aprovado",
  ],
  "Dias úteis, feriados e fechamentos": [
    "Definição de dias úteis",
    "Feriados e fechamentos aplicáveis",
  ],
  "Expediente, virada de dia e horário civil": [
    "Expediente da unidade ou serviço",
    "Virada de dia e mudanças do horário civil",
    "Separação da jornada de trabalho (M25) e da disponibilidade/agendamento (M11)",
  ],
  "Capacidade e recursos": [
    "Capacidade e recursos do escopo",
    "Unidade/serviço ao qual cada configuração se aplica",
  ],
  "Fila sem atribuição e critérios de desempate": [
    "Comportamento da fila sem atribuição",
    "Prioridades e critérios de desempate aprovados",
  ],
  "Unidade e relógio de prazo": [
    "Prazo em horas corridas ou úteis",
    "Calendário e fuso usados no cálculo",
  ],
  "Pausas, retomadas e reaberturas": [
    "Regras aprovadas para início, pausa, retomada e reabertura",
    "Efeito de cada transição sobre a contagem do prazo",
  ],
  "Escalonamento e SLA": [
    "Condições e responsáveis pelo escalonamento",
    "Regras de SLA aprovadas para o fluxo",
  ],
};

function tabForRecord(record: PrototypeRecord): CatalogTab {
  const resource = record.values.resource?.toLocaleLowerCase("pt-BR") ?? "";
  if (resource.includes("vínculo")) return "Serviços e setores";
  if (resource.includes("parâmetro")) return "Parâmetros";
  return "Catálogos";
}

export function M02PrototypeScreen({ module }: { module: PrototypeModule }) {
  const parameterOptions =
    module.fields.find((field) => field.id === "operationalParameter")
      ?.options ?? [];
  const [activeTab, setActiveTab] = useState<CatalogTab>("Catálogos");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const draftTriggerRef = useRef<HTMLButtonElement | null>(null);
  const draftDialogRef = useRef<HTMLElement | null>(null);
  const [selectedParameter, setSelectedParameter] = useState(
    parameterOptions[0] ?? "",
  );
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("Todos");
  const [query, setQuery] = useState("");
  const [records, setRecords] = useState<PrototypeRecord[]>([
    ...module.records,
  ]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const resourceOptions =
    module.fields.find((field) => field.id === "resource")?.options ?? [];
  const rows = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return records.filter((record) => {
      const matchesTab =
        activeTab === "Versões"
          ? true
          : activeTab === "Parâmetros"
            ? tabForRecord(record) === "Parâmetros"
            : activeTab === "Serviços e setores"
              ? tabForRecord(record) === "Serviços e setores"
              : tabForRecord(record) === "Catálogos";
      const matchesQuery =
        !normalizedQuery ||
        Object.values(record.values).some((value) =>
          value.toLocaleLowerCase("pt-BR").includes(normalizedQuery),
        );
      const review = record.values.review?.toLocaleLowerCase("pt-BR") ?? "";
      const matchesReview =
        reviewFilter === "Todos" ||
        (reviewFilter === "Candidato" && review.includes("candidato")) ||
        (reviewFilter === "Pendente" &&
          (review.includes("pendente") ||
            review.includes("não definido") ||
            review.includes("não aprov")));
      return matchesTab && matchesQuery && matchesReview;
    });
  }, [activeTab, query, records, reviewFilter]);

  useEffect(() => {
    if (!formOpen) return;

    const dialog = draftDialogRef.current;
    const focusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getAttribute("aria-hidden") !== "true");

    focusable()[0]?.focus();

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setFormOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const elements = focusable();
      const first = elements[0];
      const last = elements.at(-1);
      if (!first || !last) {
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      if (draftTriggerRef.current?.isConnected) draftTriggerRef.current.focus();
    };
  }, [formOpen]);

  function addLocalDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const resource = String(formData.get("resource") ?? "");
    const label = String(formData.get("label") ?? "").trim();
    const scope = String(formData.get("scope") ?? "").trim();
    const labelField = event.currentTarget.elements.namedItem("label");
    if (!(labelField instanceof HTMLInputElement)) return;
    if (!label) {
      labelField.setCustomValidity(
        "Informe um nome com pelo menos um caractere além de espaços.",
      );
      labelField.focus();
      labelField.reportValidity();
      return;
    }
    labelField.setCustomValidity("");
    if (!resource) return;

    if (editingDraftId) {
      setRecords((current) =>
        current.map((record) =>
          record.id === editingDraftId &&
          record.values.review === "Rascunho local — não homologado"
            ? {
                ...record,
                values: {
                  ...record.values,
                  resource: `${resource}: ${label}`,
                  scope: scope || "Sem escopo informado",
                },
              }
            : record,
        ),
      );
      setNotice(
        "Rascunho demonstrativo editado apenas nesta tela. Nada foi enviado ou salvo.",
      );
    } else {
      const nextVersion = records.length + 1;
      setRecords((current) => [
        {
          id: `M02-demo-local-${nextVersion}`,
          values: {
            resource: `${resource}: ${label}`,
            scope: scope || "Sem escopo informado",
            review: "Rascunho local — não homologado",
            version: `Demonstração v${nextVersion}`,
          },
        },
        ...current,
      ]);
      setNotice(
        "Rascunho demonstrativo adicionado apenas nesta tela. Nada foi enviado ou salvo.",
      );
    }
    setActiveTab(
      resource.toLocaleLowerCase("pt-BR").includes("parâmetro")
        ? "Parâmetros"
        : "Catálogos",
    );
    setReviewFilter("Todos");
    setEditingDraftId(null);
    setFormOpen(false);
  }

  function openDraftEditor(record: PrototypeRecord) {
    if (record.values.review !== "Rascunho local — não homologado") return;
    setEditingDraftId(record.id);
    setFormOpen(true);
    setNotice("");
  }

  function handleTabKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const nextIndex =
      event.key === "ArrowRight"
        ? (index + 1) % tabs.length
        : event.key === "ArrowLeft"
          ? (index - 1 + tabs.length) % tabs.length
          : null;
    if (nextIndex === null) return;

    event.preventDefault();
    setActiveTab(tabs[nextIndex]);
    setNotice("");
    tabRefs.current[nextIndex]?.focus();
  }

  const pendingCount = records.filter((record) =>
    /candidato|pendente|não definido|não aprov/i.test(
      record.values.review ?? "",
    ),
  ).length;

  return (
    <section aria-labelledby="m02-workspace-title" className="space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <strong>Demonstração M02:</strong> catálogo e parâmetros são exemplos
        sintéticos. As ações não alteram configurações institucionais e os
        rascunhos desaparecem ao sair.
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m02-workspace-title"
          >
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            {module.description}
          </p>
        </div>
        <button
          className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          onClick={() => {
            setEditingDraftId(null);
            setFormOpen(true);
            setNotice("");
          }}
          ref={draftTriggerRef}
          type="button"
        >
          Criar rascunho demonstrativo
        </button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {module.metrics.slice(0, 4).map((metric) => (
          <article
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={metric.label}
          >
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-xl font-semibold">{metric.value}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {metric.note}
            </p>
          </article>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 pt-4">
          <div
            aria-label="Áreas de configuração demonstrativas"
            className="flex gap-1 overflow-x-auto"
            role="tablist"
          >
            {tabs.map((tab, index) => (
              <button
                aria-controls="m02-panel"
                aria-selected={activeTab === tab}
                className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-700 ${
                  activeTab === tab
                    ? "border-emerald-700 text-emerald-800"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
                id={`m02-tab-${index}`}
                key={tab}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                onClick={() => {
                  setActiveTab(tab);
                  setNotice("");
                }}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                role="tab"
                tabIndex={activeTab === tab ? 0 : -1}
                type="button"
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "Versões" ? (
          <div
            aria-labelledby="m02-tab-3"
            className="p-5"
            id="m02-panel"
            role="tabpanel"
          >
            <h2 className="font-semibold">Histórico demonstrativo</h2>
            <p className="mt-1 text-sm text-slate-600">
              O histórico abaixo descreve somente exemplos de escopo. Não é
              trilha de auditoria nem registro de alteração real.
            </p>
            <ol className="mt-4 space-y-3">
              {module.flow.map((step, index) => (
                <li
                  className="flex gap-3 rounded-lg border border-slate-200 p-3"
                  key={step}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-6 text-slate-700">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div
            aria-labelledby={`m02-tab-${tabs.indexOf(activeTab)}`}
            className="p-4 sm:p-5"
            id="m02-panel"
            role="tabpanel"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-semibold">{activeTab}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {activeTab === "Parâmetros"
                    ? "Calendário, expediente, capacidade, filas e prazos permanecem sem valores institucionais."
                    : activeTab === "Serviços e setores"
                      ? "Vínculos são apenas referências sintéticas; não habilitam agenda ou atendimento."
                      : "Os exemplos não definem opções, alçadas ou regras aprovadas."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="sr-only" htmlFor="m02-search">
                  Pesquisar nesta lista
                </label>
                <input
                  className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                  id="m02-search"
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Pesquisar exemplos"
                  type="search"
                  value={query}
                />
                <label className="sr-only" htmlFor="m02-review-filter">
                  Filtrar pela situação de homologação
                </label>
                <select
                  className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                  id="m02-review-filter"
                  onChange={(event) =>
                    setReviewFilter(event.target.value as ReviewFilter)
                  }
                  value={reviewFilter}
                >
                  {(["Todos", "Candidato", "Pendente"] as const).map(
                    (filter) => (
                      <option key={filter}>{filter}</option>
                    ),
                  )}
                </select>
                <button
                  className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                  onClick={() => {
                    setQuery("");
                    setReviewFilter("Todos");
                  }}
                  type="button"
                >
                  Limpar filtros
                </button>
              </div>
            </div>

            {activeTab === "Parâmetros" && (
              <section
                aria-labelledby="m02-parameter-title"
                className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"
              >
                <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                  <div>
                    <label
                      className="block text-sm font-medium text-slate-800"
                      htmlFor="m02-parameter-select"
                    >
                      Tipo de parâmetro em análise
                    </label>
                    <select
                      className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                      id="m02-parameter-select"
                      onChange={(event) =>
                        setSelectedParameter(event.target.value)
                      }
                      value={selectedParameter}
                    >
                      {parameterOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <h3
                      className="font-semibold text-amber-950"
                      id="m02-parameter-title"
                    >
                      Decisões necessárias — D00-09
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-amber-950">
                      {(
                        parameterGuidance[selectedParameter] ?? [
                          "Definição institucional do parâmetro e seu escopo",
                        ]
                      ).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div
                  aria-live="polite"
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-amber-200 pt-3"
                >
                  <p className="text-sm text-amber-950">
                    Nenhum valor está definido. Até a homologação, esta
                    configuração permanece indisponível.
                  </p>
                  <button
                    className="cursor-not-allowed rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-500"
                    disabled
                    type="button"
                  >
                    Aplicação bloqueada
                  </button>
                </div>
              </section>
            )}

            <div aria-live="polite" className="mt-3 text-xs text-slate-500">
              {rows.length} exemplos visíveis · {pendingCount} pendentes de
              homologação
            </div>
            <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    {module.columns.map((column) => (
                      <th
                        className="px-4 py-3 font-semibold"
                        key={column.id}
                        scope="col"
                      >
                        {column.label}
                      </th>
                    ))}
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Ações demonstrativas
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((record) => (
                    <tr key={record.id}>
                      {module.columns.map((column) => (
                        <td
                          className="px-4 py-3 align-top text-slate-700"
                          key={column.id}
                        >
                          {record.values[column.id] ?? "—"}
                        </td>
                      ))}
                      <td className="px-4 py-3 align-top">
                        {record.values.review ===
                        "Rascunho local — não homologado" ? (
                          <button
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                            onClick={() => openDraftEditor(record)}
                            type="button"
                          >
                            Editar rascunho local
                          </button>
                        ) : (
                          <span className="text-xs text-slate-500">
                            Exemplo somente para leitura
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td
                        className="px-4 py-10 text-center text-slate-500"
                        colSpan={module.columns.length + 1}
                      >
                        Nenhum exemplo corresponde aos filtros.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {notice && (
        <p
          aria-live="polite"
          className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {notice}
        </p>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
          <section
            aria-labelledby="m02-dialog-title"
            aria-modal="true"
            className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
            role="dialog"
            ref={draftDialogRef}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold" id="m02-dialog-title">
                  {editingDraftId
                    ? "Editar rascunho local"
                    : "Rascunho de configuração"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Simulação local; nenhum catálogo institucional será alterado.
                </p>
              </div>
              <button
                aria-label="Fechar janela de demonstração"
                className="rounded-md px-2 text-xl text-slate-500 hover:bg-slate-100"
                onClick={() => setFormOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <form className="mt-5 space-y-4" onSubmit={addLocalDraft}>
              <div>
                <label
                  className="block text-sm font-medium"
                  htmlFor="m02-resource"
                >
                  Função do catálogo
                </label>
                <select
                  className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                  id="m02-resource"
                  name="resource"
                  defaultValue={
                    editingDraftId
                      ? (resourceOptions
                          .slice(2)
                          .find((option) =>
                            records
                              .find((record) => record.id === editingDraftId)
                              ?.values.resource?.startsWith(`${option}:`),
                          ) ?? "")
                      : ""
                  }
                  required
                >
                  <option value="">Selecione um item demonstrativo</option>
                  {resourceOptions.slice(2).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  className="block text-sm font-medium"
                  htmlFor="m02-label"
                >
                  Nome sintético do exemplo
                </label>
                <input
                  autoComplete="off"
                  className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                  id="m02-label"
                  maxLength={80}
                  name="label"
                  aria-describedby="m02-label-hint"
                  defaultValue={
                    editingDraftId
                      ? (records
                          .find((record) => record.id === editingDraftId)
                          ?.values.resource?.replace(/^[^:]+:\s*/, "") ?? "")
                      : ""
                  }
                  onInput={(event) => event.currentTarget.setCustomValidity("")}
                  placeholder="ITEM-DEMONSTRATIVO-01"
                  required
                />
                <p className="mt-1 text-xs text-slate-600" id="m02-label-hint">
                  O nome precisa conter ao menos um caractere que não seja
                  espaço.
                </p>
              </div>
              <div>
                <label
                  className="block text-sm font-medium"
                  htmlFor="m02-scope"
                >
                  Escopo demonstrativo (opcional)
                </label>
                <input
                  autoComplete="off"
                  className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                  id="m02-scope"
                  maxLength={80}
                  name="scope"
                  defaultValue={
                    editingDraftId
                      ? (records.find((record) => record.id === editingDraftId)
                          ?.values.scope ?? "")
                      : ""
                  }
                  placeholder="UNIDADE-SINTÉTICA-A"
                />
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                Use somente texto fictício. A proposta não será salva nem
                publicada, e não modifica serviços, setores, prazos ou filas.
              </div>
              <div className="flex justify-end gap-2">
                <button
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
                  onClick={() => setFormOpen(false)}
                  type="button"
                >
                  Cancelar
                </button>
                <button
                  className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900"
                  type="submit"
                >
                  Adicionar exemplo
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <p className="text-xs text-slate-600">{module.notice}</p>
    </section>
  );
}
