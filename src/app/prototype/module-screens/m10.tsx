"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule, PrototypeRecord } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextArea, TextInput } from "../../../components/ui/fields";

export function M10PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [localEvents, setLocalEvents] = useState<
    Record<string, { id: number; label: string }[]>
  >({});
  const [responsible, setResponsible] = useState("");
  const [manualDueDate, setManualDueDate] = useState("");
  const [followUpNote, setFollowUpNote] = useState("");
  const [followUpStatus, setFollowUpStatus] = useState("");
  const [followUpItem, setFollowUpItem] = useState("");
  const [nextAction, setNextAction] = useState("");
  const statusColumn = module.columns.find(
    (column) => column.id === "followUpStatus",
  );
  const statusOptions = useMemo(
    () =>
      statusColumn
        ? [
            ...new Set(
              module.records.map(({ values }) => values[statusColumn.id]),
            ),
          ]
        : [],
    [module.records, statusColumn],
  );
  useEffect(() => {
    if (statusFilter !== "all" && !statusOptions.includes(statusFilter)) {
      setStatusFilter("all");
    }
  }, [statusFilter, statusOptions]);
  const rows = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return module.records.filter((record) => {
      const matchesQuery = Object.values(record.values)
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "all" ||
        record.values[statusColumn?.id ?? ""] === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [module.records, query, statusColumn, statusFilter]);
  const selectedRecord = rows.find((record) => record.id === selectedId);
  useEffect(() => {
    if (selectedId !== null && !rows.some(({ id }) => id === selectedId)) {
      setSelectedId(null);
    }
  }, [rows, selectedId]);
  useEffect(() => {
    if (selectedId === null) return;
    setResponsible("");
    setManualDueDate("");
    setFollowUpNote("");
    setFollowUpStatus("");
  }, [selectedId]);
  const flow = module.flow;
  const hasActiveFilters = query.trim().length > 0 || statusFilter !== "all";

  function recordManualFollowUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRecord || !responsible.trim() || !manualDueDate) return;
    const note = followUpNote.trim();
    const label = [
      `Pendência: ${followUpItem.trim() || "não informada"}`,
      `Responsável sintético: ${responsible.trim()}`,
      `Prazo manual: ${manualDueDate}`,
      `Situação candidata: ${followUpStatus || "Aguardando definição institucional"}`,
      `Próxima providência: ${nextAction.trim() || "não informada"}`,
      note ? `Nota sintética: ${note}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    setLocalEvents((events) => ({
      ...events,
      [selectedRecord.id]: [
        ...(events[selectedRecord.id] ?? []),
        {
          id: (events[selectedRecord.id]?.at(-1)?.id ?? 0) + 1,
          label,
        },
      ],
    }));
    setFollowUpStatus(
      "Rascunho de acompanhamento registrado somente nesta sessão.",
    );
    setResponsible("");
    setManualDueDate("");
    setFollowUpNote("");
    setFollowUpItem("");
    setNextAction("");
  }

  function renderRecordDetails(record: PrototypeRecord) {
    return module.columns.map((column) => (
      <div
        className="py-3 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-4"
        key={column.id}
      >
        <dt className="text-sm font-medium text-slate-600">{column.label}</dt>
        <dd className="mt-1 break-words text-sm text-slate-900 sm:mt-0">
          {record.values[column.id] ?? "—"}
        </dd>
      </div>
    ));
  }

  return (
    <div className="space-y-7">
      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
      </header>

      <section
        aria-label="Aviso sobre o protótipo"
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
      >
        <p className="font-semibold">
          Demonstração somente com dados sintéticos
        </p>
        <p className="mt-1 leading-6">
          Nada é consultado ou salvo. Não informe dados pessoais. Prazos,
          alertas, atribuições e cálculos de SLA estão bloqueados até
          homologação.
        </p>
      </section>

      <section
        aria-label="Resumo do módulo"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {module.metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-4"
            key={metric.label}
          >
            <h2 className="text-sm font-medium text-slate-600">
              {metric.label}
            </h2>
            <p className="mt-2 text-xl font-semibold text-slate-950">
              {metric.value}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {metric.note}
            </p>
          </article>
        ))}
      </section>

      <section
        aria-labelledby="m10-followups-title"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-semibold" id="m10-followups-title">
            Acompanhamentos fictícios
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Selecione um exemplo para consultar detalhes nesta tela. A lista não
            representa solicitações reais.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_16rem]">
            <div>
              <label
                className="mb-1 block text-sm font-medium text-slate-700"
                htmlFor="m10-search"
              >
                Pesquisar exemplos
              </label>
              <TextInput
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                id="m10-search"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedId(null);
                }}
                placeholder="Buscar solicitação ou pendência"
                type="search"
                value={query}
              />
            </div>
            {statusColumn && (
              <div>
                <label
                  className="mb-1 block text-sm font-medium text-slate-700"
                  htmlFor="m10-status-filter"
                >
                  Situação demonstrativa
                </label>
                <Select
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  id="m10-status-filter"
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setSelectedId(null);
                  }}
                  value={statusFilter}
                >
                  <option value="all">Todas</option>
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p aria-live="polite" className="text-sm text-slate-600">
              {rows.length} de {module.records.length} exemplos visíveis
            </p>
            <Button
              variant="custom"
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!hasActiveFilters}
              id="m10-clear-filters"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                setSelectedId(null);
              }}
              type="button"
            >
              Limpar filtros
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <caption className="sr-only">
              Acompanhamentos e prazos fictícios do protótipo M10
            </caption>
            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                {module.columns.map((column) => (
                  <th
                    className="whitespace-nowrap px-4 py-3 font-semibold"
                    key={column.id}
                    scope="col"
                  >
                    {column.label}
                  </th>
                ))}
                <th className="px-4 py-3 font-semibold" scope="col">
                  Detalhes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((record) => {
                const isSelected = selectedId === record.id;
                return (
                  <tr
                    className={isSelected ? "bg-emerald-50" : ""}
                    key={record.id}
                  >
                    {module.columns.map((column) => (
                      <td className="px-4 py-3 text-slate-800" key={column.id}>
                        {record.values[column.id] ?? "—"}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <Button
                        variant="custom"
                        aria-controls="m10-record-detail"
                        aria-expanded={isSelected}
                        className="rounded-md px-2 py-1 font-medium text-emerald-800 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                        onClick={() =>
                          setSelectedId(isSelected ? null : record.id)
                        }
                        type="button"
                      >
                        {isSelected ? "Fechar detalhes" : "Ver detalhes"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td
                    className="px-4 py-8 text-center text-slate-600"
                    colSpan={module.columns.length + 1}
                  >
                    Nenhum exemplo corresponde aos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedRecord && (
        <section
          aria-labelledby="m10-record-detail-title"
          className="rounded-2xl border border-emerald-200 bg-white p-5"
          id="m10-record-detail"
        >
          <h2 className="text-lg font-semibold" id="m10-record-detail-title">
            Detalhes do exemplo {selectedRecord.values.requestReference}
          </h2>
          <dl className="mt-3 divide-y divide-slate-100">
            {renderRecordDetails(selectedRecord)}
          </dl>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Histórico desta sessão
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Rascunho sintético local; não altera solicitação real nem é salvo.
            </p>
            <form
              className="mt-3 grid gap-3 sm:grid-cols-2"
              onSubmit={recordManualFollowUp}
            >
              <label
                className="text-sm font-medium text-slate-800"
                htmlFor="m10-responsible"
              >
                Responsável sintético
                <TextInput
                  fieldSize="small"
                  autoComplete="off"
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3"
                  id="m10-responsible"
                  maxLength={80}
                  onChange={(event) => setResponsible(event.target.value)}
                  required
                  value={responsible}
                />
              </label>
              <label
                className="text-sm font-medium text-slate-800"
                htmlFor="m10-follow-up-item"
              >
                Pendência / acompanhamento sintético
                <TextArea
                  id="m10-follow-up-item"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  maxLength={240}
                  onChange={(event) => setFollowUpItem(event.target.value)}
                  value={followUpItem}
                />
              </label>
              <label
                className="text-sm font-medium text-slate-800"
                htmlFor="m10-follow-up-status"
              >
                Situação candidata
                <Select
                  id="m10-follow-up-status"
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3"
                  onChange={(event) => setFollowUpStatus(event.target.value)}
                  value={followUpStatus}
                >
                  <option value="">Aguardando definição institucional</option>
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </label>
              <label
                className="text-sm font-medium text-slate-800"
                htmlFor="m10-next-action"
              >
                Próxima providência sintética
                <TextInput
                  id="m10-next-action"
                  fieldSize="small"
                  autoComplete="off"
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3"
                  maxLength={160}
                  onChange={(event) => setNextAction(event.target.value)}
                  value={nextAction}
                />
              </label>
              <label
                className="text-sm font-medium text-slate-800"
                htmlFor="m10-manual-due-date"
              >
                Prazo manual (data informada)
                <TextInput
                  fieldSize="small"
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3"
                  id="m10-manual-due-date"
                  onChange={(event) => setManualDueDate(event.target.value)}
                  required
                  type="date"
                  value={manualDueDate}
                />
              </label>
              <label
                className="text-sm font-medium text-slate-800 sm:col-span-2"
                htmlFor="m10-follow-up-note"
              >
                Nota sintética (opcional)
                <TextArea
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  id="m10-follow-up-note"
                  maxLength={240}
                  onChange={(event) => setFollowUpNote(event.target.value)}
                  value={followUpNote}
                />
              </label>
              <Button
                variant="custom"
                className="min-h-10 w-fit rounded-md border border-emerald-700 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                type="submit"
              >
                Registrar rascunho local
              </Button>
            </form>
            <p className="mt-2 text-xs text-slate-600">
              A data é apenas o valor digitado. Não há cálculo de SLA,
              calendário, alertas, atribuição institucional, API ou
              persistência.
            </p>
            {followUpStatus ? <p role="status">{followUpStatus}</p> : null}
            <ol
              aria-live="polite"
              className="mt-3 list-inside list-disc text-sm text-slate-700"
            >
              {(localEvents[selectedRecord.id] ?? []).map((event) => (
                <li key={event.id}>{event.label}</li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section
        aria-labelledby="m10-flow-title"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold" id="m10-flow-title">
              Jornada demonstrativa
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Navegação local entre as etapas; nenhuma ação operacional é
              executada.
            </p>
          </div>
          <p aria-live="polite" className="text-sm text-slate-600">
            Etapa {flow.length ? activeStep + 1 : 0} de {flow.length}
          </p>
        </div>
        <ol className="mt-4 space-y-2">
          {flow.map((step, index) => (
            <li key={step}>
              <Button
                variant="custom"
                aria-current={activeStep === index ? "step" : undefined}
                className={`w-full rounded-lg border p-3 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${activeStep === index ? "border-emerald-400 bg-emerald-50 text-emerald-950" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                onClick={() => setActiveStep(index)}
                type="button"
              >
                <span className="mr-2 text-xs font-semibold text-slate-500">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {step}
              </Button>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="custom"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={activeStep === 0}
            onClick={() => setActiveStep((step) => Math.max(0, step - 1))}
            type="button"
          >
            Etapa anterior
          </Button>
          <Button
            variant="custom"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={activeStep >= flow.length - 1}
            onClick={() =>
              setActiveStep((step) => Math.min(flow.length - 1, step + 1))
            }
            type="button"
          >
            Próxima etapa
          </Button>
        </div>
      </section>

      <section
        aria-labelledby="m10-sla-blocked-title"
        className="rounded-xl border border-slate-300 bg-slate-50 p-4"
      >
        <h2 className="font-semibold text-slate-900" id="m10-sla-blocked-title">
          Regras de prazo e SLA — bloqueadas
        </h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm leading-6 text-slate-700">
          <li>
            Calendário, fuso, dias úteis e início da contagem não estão
            definidos.
          </li>
          <li>
            Estados, pausas, reabertura, alertas e escalonamento aguardam
            homologação.
          </li>
          <li>
            Os exemplos não calculam atraso nem estabelecem prioridade de
            atendimento.
          </li>
        </ul>
      </section>
    </div>
  );
}
