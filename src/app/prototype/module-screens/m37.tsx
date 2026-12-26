"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

function statusOf(record: PrototypeModule["records"][number]) {
  return record.values.status ?? "Estado demonstrativo não definido";
}

function itemOf(record: PrototypeModule["records"][number]) {
  return record.values.item ?? record.values.equipment ?? "Item fictício";
}

export function M37PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedRecordId) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedRecordId(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedRecordId]);

  const statuses = useMemo(
    () => [...new Set(module.records.map(statusOf))],
    [module.records],
  );
  const visibleRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");

    return module.records.filter((record) => {
      const matchesStatus =
        statusFilter === "all" || statusOf(record) === statusFilter;
      const searchableText = [
        itemOf(record),
        statusOf(record),
        ...Object.values(record.values),
      ]
        .join(" ")
        .toLocaleLowerCase("pt-BR");
      return matchesStatus && searchableText.includes(normalizedQuery);
    });
  }, [module.records, query, statusFilter]);

  return (
    <section aria-labelledby="m37-screen-title" className="space-y-6">
      <div
        className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        role="note"
      >
        Protótipo M37 com itens fictícios. Não consulta pessoas ou estoque real
        e não executa reserva, entrega, empréstimo, devolução ou manutenção.
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m37-screen-title"
          >
            Equipamentos hospitalares e assistivos
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            A lista demonstra como itens e estados candidatos poderiam ser
            consultados após aprovação institucional.
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-950">
          Operação bloqueada — D00-28 pendente
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {module.metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={metric.label}
          >
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-xl font-semibold">{metric.value}</p>
            <p className="mt-1 text-sm text-slate-600">{metric.note}</p>
          </article>
        ))}
      </div>

      <section
        aria-describedby="m37-list-description"
        aria-labelledby="m37-list-title"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-semibold" id="m37-list-title">
              Itens de demonstração
            </h2>
            <p
              className="mt-1 text-sm text-slate-500"
              id="m37-list-description"
            >
              Os filtros atuam somente nesta lista fictícia, na memória da tela.
            </p>
          </div>
          <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
            <label className="text-sm font-medium" htmlFor="m37-search">
              Buscar item
              <TextInput
                autoComplete="off"
                className="mt-1 block w-full min-w-56 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m37-search"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedRecordId(null);
                }}
                placeholder="Ex.: cadeira de rodas"
                type="search"
                value={query}
              />
            </label>
            {(query || statusFilter !== "all") && (
              <Button
                variant="custom"
                className="min-h-10 self-end rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                  setSelectedRecordId(null);
                }}
                type="button"
              >
                Limpar filtros
              </Button>
            )}
            <label className="text-sm font-medium" htmlFor="m37-status-filter">
              Filtrar por estado demonstrativo
              <Select
                className="mt-1 block w-full min-w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m37-status-filter"
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setSelectedRecordId(null);
                }}
                value={statusFilter}
              >
                <option value="all">Todos os estados candidatos</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Lista local de equipamentos fictícios e seus estados
              demonstrativos
            </caption>
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                {module.columns.map((column) => (
                  <th className="px-4 py-3 font-semibold" key={column.id}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRecords.map((record) => (
                <tr key={record.id}>
                  {module.columns.map((column) => (
                    <td className="px-4 py-4" key={column.id}>
                      {column.id === "record" ? (
                        <Button
                          variant="custom"
                          aria-controls={
                            selectedRecordId === record.id
                              ? "m37-selected-record"
                              : undefined
                          }
                          aria-expanded={selectedRecordId === record.id}
                          className="font-medium text-emerald-800 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                          onClick={() =>
                            setSelectedRecordId((current) =>
                              current === record.id ? null : record.id,
                            )
                          }
                          type="button"
                        >
                          {record.values[column.id] ?? "Abrir exemplo"}
                        </Button>
                      ) : column.id === "item" || column.id === "equipment" ? (
                        itemOf(record)
                      ) : (
                        (record.values[column.id] ?? "—")
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              {visibleRecords.length === 0 && (
                <tr>
                  <td
                    className="px-5 py-8 text-center text-slate-500"
                    colSpan={Math.max(module.columns.length, 1)}
                  >
                    Nenhum item fictício corresponde aos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {visibleRecords
          .filter((record) => record.id === selectedRecordId)
          .map((record) => (
            <aside
              aria-labelledby="m37-selected-record-title"
              className="border-t border-slate-100 bg-slate-50 p-5"
              id="m37-selected-record"
              key={record.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold" id="m37-selected-record-title">
                    Detalhes do exemplo selecionado
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {itemOf(record)} · {statusOf(record)}
                  </p>
                </div>
                <Button
                  variant="custom"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  onClick={() => setSelectedRecordId(null)}
                  type="button"
                >
                  Fechar detalhes
                </Button>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                Nenhuma movimentação ou disponibilidade real foi consultada.
              </p>
              <p className="mt-2 text-sm text-slate-700">
                <span className="font-medium">Próxima etapa candidata: </span>
                {record.values.nextStep ?? "Aguardando definição institucional"}
              </p>
            </aside>
          ))}
        <p
          aria-live="polite"
          className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500"
        >
          {visibleRecords.length} de {module.records.length} itens fictícios
          exibidos; nenhuma alteração foi salva.
        </p>
      </section>

      <section
        aria-labelledby="m37-flow-title"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h2 className="font-semibold" id="m37-flow-title">
          Fluxo candidato
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
          {module.flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <p className="text-sm text-slate-600">{module.notice}</p>
    </section>
  );
}
