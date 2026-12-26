"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule, PrototypeRecord } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

const candidateStatuses = [
  "Recebida (estado candidato)",
  "Aguardando triagem (estado candidato)",
  "Em atendimento (estado candidato)",
  "Encaminhada (estado candidato)",
  "Aguardando retorno (estado candidato)",
  "Concluída (estado candidato)",
] as const;

const visibleColumns = [
  "protocol",
  "form",
  "beneficiary",
  "status",
  "updatedAt",
];

function displayStatus(record: PrototypeRecord) {
  return record.values.status ?? "Estado candidato — sem definição";
}

export function M07PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [records, setRecords] = useState<PrototypeRecord[]>(() =>
    module.records.map((record) => ({
      ...record,
      values: { ...record.values },
    })),
  );
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    module.records[0]?.id ?? null,
  );
  const [notice, setNotice] = useState("");

  const statuses = useMemo(
    () => [...new Set(records.map(displayStatus))],
    [records],
  );
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    return records.filter((record) => {
      const matchesStatus =
        statusFilter === "all" || displayStatus(record) === statusFilter;
      const matchesSearch =
        query.length === 0 ||
        [record.values.protocol, record.values.beneficiary]
          .filter(Boolean)
          .some((value) => value?.toLocaleLowerCase("pt-BR").includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [records, search, statusFilter]);
  const selected = records.find((record) => record.id === selectedId) ?? null;
  const columns = module.columns.filter((column) =>
    visibleColumns.includes(column.id),
  );
  const selectedStatusIndex = selected
    ? candidateStatuses.indexOf(
        displayStatus(selected) as (typeof candidateStatuses)[number],
      )
    : -1;

  function advanceCandidateStatus() {
    if (
      !selected ||
      selectedStatusIndex < 0 ||
      selectedStatusIndex >= candidateStatuses.length - 1
    ) {
      return;
    }

    const nextStatus = candidateStatuses[selectedStatusIndex + 1];
    if (!nextStatus) return;

    setRecords((current) =>
      current.map((record) =>
        record.id === selected.id
          ? {
              ...record,
              values: {
                ...record.values,
                status: nextStatus,
                updatedAt: "Atualizado nesta sessão demonstrativa",
              },
            }
          : record,
      ),
    );
    if (statusFilter !== "all" && nextStatus !== statusFilter) {
      setSelectedId(null);
    }
    setNotice(
      "Estado candidato avançado somente nesta sessão. Nenhuma solicitação real foi atualizada.",
    );
  }

  return (
    <section aria-labelledby="m07-title" className="space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        Demonstração M07: use somente referências DEMO. Nenhum dado é enviado,
        salvo ou conectado a uma API.
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m07-title"
          >
            Solicitações e protocolos
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Acompanhe exemplos fictícios vinculados ao cadastro central e revise
            os estados candidatos antes da homologação.
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-950">
          Operação institucional bloqueada
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Solicitações demonstrativas", String(records.length)],
          ["Formulários F01–F08", "8 prévias"],
          ["Persistência real", "Desativada"],
        ].map(([label, value]) => (
          <div
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={label}
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.8fr)]">
        <section
          aria-labelledby="m07-table-title"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold" id="m07-table-title">
                Solicitações fictícias
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Protocolo e estado são exemplos, não registros oficiais.
              </p>
            </div>
            <label className="text-sm font-medium" htmlFor="m07-status-filter">
              Filtrar exemplos por estado
              <Select
                fieldSize="small"
                className="mt-1 block min-w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m07-status-filter"
                onChange={(event) => {
                  const nextFilter = event.target.value;
                  const nextRecords = records.filter(
                    (record) =>
                      (nextFilter === "all" ||
                        displayStatus(record) === nextFilter) &&
                      [record.values.protocol, record.values.beneficiary]
                        .filter(Boolean)
                        .some((value) =>
                          value
                            ?.toLocaleLowerCase("pt-BR")
                            .includes(search.trim().toLocaleLowerCase("pt-BR")),
                        ),
                  );
                  setStatusFilter(nextFilter);
                  setSelectedId(nextRecords[0]?.id ?? null);
                }}
                value={statusFilter}
              >
                <option value="all">Todos os estados dos exemplos</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
            </label>
          </div>

          <div className="overflow-x-auto">
            <label
              className="block border-b border-slate-100 px-5 py-3 text-sm font-medium text-slate-700"
              htmlFor="m07-search"
            >
              Buscar por protocolo ou nome fictício
              <TextInput
                fieldSize="small"
                aria-label="Buscar solicitação por protocolo ou nome fictício"
                className="mt-1 block min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal sm:max-w-md"
                id="m07-search"
                onChange={(event) => {
                  const nextSearch = event.target.value;
                  const query = nextSearch.trim().toLocaleLowerCase("pt-BR");
                  const nextRecords = records.filter((record) => {
                    const matchesStatus =
                      statusFilter === "all" ||
                      displayStatus(record) === statusFilter;
                    const matchesSearch =
                      query.length === 0 ||
                      [record.values.protocol, record.values.beneficiary]
                        .filter(Boolean)
                        .some((value) =>
                          value?.toLocaleLowerCase("pt-BR").includes(query),
                        );
                    return matchesStatus && matchesSearch;
                  });
                  setSearch(nextSearch);
                  setSelectedId(nextRecords[0]?.id ?? null);
                }}
                placeholder="Ex.: DEMO-M07-0001"
                type="search"
                value={search}
              />
            </label>
            <div className="border-b border-slate-100 px-5 pb-3">
              <Button
                aria-label="Limpar filtros das solicitações fictícias"
                className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setSelectedId(records[0]?.id ?? null);
                  setNotice("Filtros limpos nos exemplos desta sessão.");
                }}
                type="button"
                variant="custom"
              >
                Limpar filtros
              </Button>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {columns.map((column) => (
                    <th className="px-4 py-3 font-semibold" key={column.id}>
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((record) => (
                  <tr
                    className={
                      selectedId === record.id ? "bg-emerald-50/70" : undefined
                    }
                    key={record.id}
                  >
                    {columns.map((column, index) => (
                      <td className="px-4 py-4" key={column.id}>
                        {index === 0 ? (
                          <Button
                            variant="custom"
                            aria-pressed={selectedId === record.id}
                            className="font-semibold text-emerald-800 underline-offset-2 hover:underline"
                            onClick={() => {
                              setSelectedId(record.id);
                            }}
                            type="button"
                          >
                            {record.values[column.id] ?? "DEMO-M07"}
                          </Button>
                        ) : (
                          (record.values[column.id] ?? "—")
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td
                      className="px-5 py-8 text-center text-slate-500"
                      colSpan={Math.max(columns.length, 1)}
                    >
                      Não há exemplos neste estado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            {filteredRecords.length} exemplos visíveis · todos os
            identificadores começam com DEMO
          </p>
        </section>

        <aside
          aria-labelledby="m07-detail-title"
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="font-semibold" id="m07-detail-title">
            Detalhe da solicitação
          </h2>
          {selected ? (
            <>
              <p className="mt-1 text-sm text-slate-500">
                Detalhe do exemplo selecionado; nenhum histórico real é
                consultado.
              </p>
              <dl className="mt-5 space-y-4">
                {columns.map((column) => (
                  <div
                    className="border-b border-slate-100 pb-3"
                    key={column.id}
                  >
                    <dt className="text-xs font-medium uppercase text-slate-500">
                      {column.label}
                    </dt>
                    <dd className="mt-1 break-words font-medium">
                      {selected.values[column.id] ?? "—"}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                O formato do protocolo, a sequência de estados, prazos, autoria
                e encaminhamentos dependem de aprovação institucional. Esta
                sequência serve somente para demonstrar a interface.
              </p>
              <Button
                variant="custom"
                className="mt-4 w-full rounded-lg border border-emerald-700 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={
                  selectedStatusIndex < 0 ||
                  selectedStatusIndex >= candidateStatuses.length - 1
                }
                onClick={advanceCandidateStatus}
                type="button"
              >
                Avançar estado candidato (simulação local)
              </Button>
            </>
          ) : (
            <p className="mt-4 text-sm text-slate-600">
              Selecione um protocolo demonstrativo para abrir seu detalhe.
            </p>
          )}
          {notice && (
            <p
              aria-live="polite"
              className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
            >
              {notice}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
