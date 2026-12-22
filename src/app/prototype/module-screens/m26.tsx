"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

export function M26PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todas as etapas");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const statuses = useMemo(
    () => [...new Set(module.records.map(({ values }) => values.status))],
    [module.records],
  );
  const visibleRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return module.records.filter(({ values }) => {
      const matchesStatus =
        statusFilter === "Todas as etapas" || values.status === statusFilter;
      const matchesQuery =
        !normalizedQuery ||
        Object.values(values).some((value) =>
          value.toLocaleLowerCase("pt-BR").includes(normalizedQuery),
        );
      return matchesStatus && matchesQuery;
    });
  }, [module.records, query, statusFilter]);
  const selectedRecord = module.records.find(({ id }) => id === selectedId);
  useEffect(() => {
    if (selectedId !== null && !selectedRecord) setSelectedId(null);
  }, [selectedId, selectedRecord]);

  return (
    <main className="space-y-6" aria-labelledby="m26-title">
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
        <p className="text-xs font-semibold uppercase tracking-wide">
          Demonstração · somente dados sintéticos
        </p>
        <p className="mt-2 text-sm leading-6">
          Nenhuma tarefa, atribuição, aprovação ou notificação será criada. Não
          informe nomes ou dados de pessoas reais.
        </p>
      </section>

      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 id="m26-title" className="mt-1 text-2xl font-semibold">
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          {module.description}
        </p>
      </header>

      <section
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Indicadores demonstrativos"
      >
        {module.metrics.map((metric) => (
          <article
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={metric.label}
          >
            <h2 className="text-sm font-medium text-slate-600">
              {metric.label}
            </h2>
            <p className="mt-2 text-lg font-semibold text-slate-950">
              {metric.value}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {metric.note}
            </p>
          </article>
        ))}
      </section>

      <section
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        aria-labelledby="m26-board-title"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 id="m26-board-title" className="text-lg font-semibold">
              Quadro demonstrativo
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Etapas e dependências são exemplos candidatos, sem operação real.
            </p>
          </div>
          <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
            <div>
              <label
                htmlFor="m26-search"
                className="mb-1 block text-sm font-medium text-slate-800"
              >
                Buscar exemplos
              </label>
              <TextInput
                id="m26-search"
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedId(null);
                }}
                placeholder="Título, área ou dependência"
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              />
            </div>
            <div>
              <label
                htmlFor="m26-status-filter"
                className="mb-1 block text-sm font-medium text-slate-800"
              >
                Filtrar etapa
              </label>
              <Select
                id="m26-status-filter"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setSelectedId(null);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              >
                <option>Todas as etapas</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
          <p className="text-sm text-slate-600" aria-live="polite">
            {visibleRecords.length} exemplo(s) visível(is) · filtragem nesta
            tela
          </p>
          {(query || statusFilter !== "Todas as etapas") && (
            <Button
              variant="custom"
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("Todas as etapas");
                setSelectedId(null);
              }}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-emerald-900 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            >
              Limpar filtros
            </Button>
          )}
        </div>

        {visibleRecords.length > 0 ? (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  {module.columns.map((column) => (
                    <th
                      scope="col"
                      className="px-5 py-3 font-semibold"
                      key={column.id}
                    >
                      {column.label}
                    </th>
                  ))}
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Detalhes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRecords.map((record) => (
                  <tr
                    className={
                      selectedId === record.id ? "bg-emerald-50" : "bg-white"
                    }
                    key={record.id}
                  >
                    {module.columns.map((column) => (
                      <td className="px-5 py-4" key={column.id}>
                        {record.values[column.id] ?? "—"}
                      </td>
                    ))}
                    <td className="px-5 py-4">
                      <Button
                        variant="custom"
                        type="button"
                        aria-pressed={selectedId === record.id}
                        onClick={() =>
                          setSelectedId((currentId) =>
                            currentId === record.id ? null : record.id,
                          )
                        }
                        className="rounded-md border border-emerald-800 px-3 py-1.5 font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                      >
                        Ver exemplo
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-10 text-center" role="status">
            <p className="font-medium text-slate-800">
              Nenhum exemplo corresponde aos filtros.
            </p>
            <Button
              variant="custom"
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("Todas as etapas");
              }}
              className="mt-2 rounded-md px-3 py-2 text-sm font-medium text-emerald-900 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            >
              Limpar filtros
            </Button>
          </div>
        )}
      </section>

      {selectedRecord && (
        <section
          aria-labelledby="m26-detail-title"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="m26-detail-title" className="font-semibold">
                Detalhes demonstrativos
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                A seleção é local e desaparece ao sair da página.
              </p>
            </div>
            <Button
              variant="custom"
              type="button"
              onClick={() => setSelectedId(null)}
              className="rounded-md border border-slate-400 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            >
              Fechar detalhes
            </Button>
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {module.columns.map((column) => (
              <div
                key={column.id}
                className="rounded-lg border border-emerald-100 bg-white p-3"
              >
                <dt className="text-xs font-medium text-slate-600">
                  {column.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-950">
                  {selectedRecord.values[column.id] ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Fluxo previsto — sem execução</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2">
          {module.flow.map((step, index) => (
            <li className="rounded-xl border border-slate-200 p-4" key={step}>
              <p className="text-xs font-semibold text-emerald-900">
                ETAPA {index + 1}
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{step}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-600">
          {module.notice}
        </p>
      </section>
    </main>
  );
}
