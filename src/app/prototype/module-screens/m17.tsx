"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";

type View = "painel" | "escala" | "deslocamentos" | "abastecimento";

const views: Array<{ id: View; label: string }> = [
  { id: "painel", label: "Painel" },
  { id: "escala", label: "Escala e jornada" },
  { id: "deslocamentos", label: "Deslocamentos" },
  { id: "abastecimento", label: "Abastecimento" },
];

const demoSteps = [
  "Conferir escala demonstrativa",
  "Revisar veículo de exemplo",
  "Visualizar horários e odômetro fictícios",
  "Encerrar demonstração sem registrar viagem",
];

export function M17PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [view, setView] = useState<View>("painel");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState("");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const records = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    return module.records.filter((record) => {
      const matchesQuery = Object.values(record.values)
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(query);
      const status = record.values.status ?? "";
      const hasMissingReadings = /sem horários|sem leitura/i.test(
        `${record.values.times ?? ""} ${record.values.odometer ?? ""} ${status}`,
      );
      const matchesStatus =
        statusFilter === "todos" ||
        (statusFilter === "sem-horarios"
          ? hasMissingReadings
          : !hasMissingReadings);
      return matchesQuery && matchesStatus;
    });
  }, [module.records, search, statusFilter]);

  const selectedRecord = records.find(
    (record) => record.id === selectedRecordId,
  );

  function announceDemo(action: string) {
    setMessage(
      `${action}: somente demonstração local. Nenhuma viagem, abastecimento ou operação real foi registrada.`,
    );
  }

  const columns = module.columns;

  return (
    <section aria-labelledby="m17-title" className="space-y-6">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <p className="font-semibold">Demonstração M17 — dados fictícios</p>
        <p className="mt-1">
          Sem conexão com frota, GPS, API ou banco. Não informe placas,
          endereços, nomes, contatos ou dados de passageiros.
        </p>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m17-title"
          >
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Escalas, jornadas, deslocamentos e abastecimento em uma área de
            prévia. As regras operacionais ainda aguardam homologação.
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-900">
          Candidato · operação bloqueada
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Registros reais",
            value: "0",
            note: "Nenhum dado operacional conectado",
          },
          {
            label: "Integração",
            value: "Desativada",
            note: "Sem GPS, frota ou persistência",
          },
          { label: "Homologação", value: "Pendente", note: "D00-10 e D00-19" },
        ].map((item) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={item.label}
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-xl font-semibold">{item.value}</p>
            <p className="mt-1 text-xs text-slate-500">{item.note}</p>
          </article>
        ))}
      </div>

      <nav
        aria-label="Telas demonstrativas do M17"
        className="flex flex-wrap gap-2"
      >
        {views.map((item) => (
          <button
            aria-pressed={view === item.id}
            className={`rounded-lg border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${view === item.id ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
            key={item.id}
            onClick={() => {
              setView(item.id);
              setMessage("");
            }}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </nav>

      {message && (
        <p
          aria-live="polite"
          className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-950"
          role="status"
        >
          {message}
        </p>
      )}

      {view === "painel" && (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Jornada demonstrativa</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Etapa {step + 1} de {demoSteps.length}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                Sem ação operacional
              </span>
            </div>
            <ol className="mt-4 space-y-2">
              {demoSteps.map((item, index) => (
                <li
                  className={`rounded-xl border p-3 text-sm ${step === index ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}
                  key={item}
                >
                  <span className="mr-2 text-xs font-semibold text-slate-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                disabled={step === demoSteps.length - 1}
                onClick={() =>
                  setStep((current) =>
                    Math.min(current + 1, demoSteps.length - 1),
                  )
                }
                type="button"
              >
                Avançar demonstração
              </button>
              <button
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                onClick={() => setStep(0)}
                type="button"
              >
                Reiniciar
              </button>
            </div>
          </article>
          <aside className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Aguardando decisão institucional</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
              <li>Critérios de escala, jornada, autorização e alçadas.</li>
              <li>
                Regras de odômetro, combustível, ocorrências e patrimônio.
              </li>
              <li>
                Minimização de dados e retenção de registros operacionais.
              </li>
            </ul>
            <button
              className="mt-5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              onClick={() => announceDemo("Consulta de bloqueios")}
              type="button"
            >
              Revisar bloqueios
            </button>
          </aside>
        </div>
      )}

      {view !== "painel" && (
        <section
          aria-labelledby="m17-table-title"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold" id="m17-table-title">
                {views.find((item) => item.id === view)?.label}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Amostras sintéticas; não representam jornadas ou viagens reais.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <label className="text-sm font-medium text-slate-700">
                <span className="sr-only">Pesquisar exemplos</span>
                <input
                  className="w-56 rounded-lg border border-slate-300 px-3 py-2"
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSelectedRecordId(null);
                  }}
                  placeholder="Pesquisar exemplos"
                  type="search"
                  value={search}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                <span className="sr-only">Filtrar exemplos</span>
                <select
                  className="rounded-lg border border-slate-300 px-3 py-2"
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setSelectedRecordId(null);
                  }}
                  value={statusFilter}
                >
                  <option value="todos">Todos os exemplos</option>
                  <option value="com-exemplo">Com dados demonstrativos</option>
                  <option value="sem-horarios">Sem horário ou leitura</option>
                </select>
              </label>
            </div>
          </div>
          {view === "abastecimento" && (
            <div className="m-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              Conferência visual somente. Não há valores, comprovantes ou
              lançamentos reais nesta demonstração.
              <button
                className="ml-3 underline underline-offset-2"
                onClick={() => announceDemo("Conferência de abastecimento")}
                type="button"
              >
                Exibir aviso
              </button>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Exemplos fictícios do módulo de motoristas e deslocamentos
              </caption>
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {columns.map((column) => (
                    <th
                      className="px-5 py-3 font-semibold"
                      key={column.id}
                      scope="col"
                    >
                      {column.label}
                    </th>
                  ))}
                  <th className="px-5 py-3 font-semibold" scope="col">
                    Ação
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record.id}>
                    {columns.map((column) => (
                      <td className="px-5 py-4" key={column.id}>
                        {record.values[column.id] ?? "—"}
                      </td>
                    ))}
                    <td className="px-5 py-4">
                      <button
                        aria-controls="m17-record-detail"
                        aria-expanded={selectedRecordId === record.id}
                        className="rounded-md text-sm font-medium text-emerald-800 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                        onClick={() => {
                          setSelectedRecordId((current) =>
                            current === record.id ? null : record.id,
                          );
                          setMessage("");
                        }}
                        type="button"
                      >
                        {selectedRecordId === record.id
                          ? "Fechar detalhes"
                          : "Ver detalhes"}
                      </button>
                    </td>
                  </tr>
                ))}
                {!records.length && (
                  <tr>
                    <td
                      className="px-5 py-8 text-center text-slate-500"
                      colSpan={columns.length + 1}
                    >
                      <span className="block">
                        Nenhum exemplo corresponde aos filtros.
                      </span>
                      <button
                        className="mt-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("todos");
                          setSelectedRecordId(null);
                          setMessage("Filtros da demonstração limpos.");
                        }}
                        type="button"
                      >
                        Limpar filtros
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {selectedRecord && (
            <aside
              aria-labelledby="m17-record-detail-title"
              className="border-t border-slate-100 bg-slate-50 p-5"
              id="m17-record-detail"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3
                    className="font-semibold text-slate-900"
                    id="m17-record-detail-title"
                  >
                    Detalhes do exemplo selecionado
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Informações fictícias para conferência visual; sem registro
                    de viagem ou abastecimento.
                  </p>
                </div>
                <button
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  onClick={() => setSelectedRecordId(null)}
                  type="button"
                >
                  Fechar
                </button>
              </div>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {columns.map((column) => (
                  <div
                    className="rounded-lg border border-slate-200 bg-white p-3"
                    key={column.id}
                  >
                    <dt className="text-xs font-medium text-slate-500">
                      {column.label}
                    </dt>
                    <dd className="mt-1 text-sm text-slate-900">
                      {selectedRecord.values[column.id] ?? "—"}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
            <p aria-live="polite" className="text-xs text-slate-500">
              {records.length} exemplos visíveis · dados apenas demonstrativos
            </p>
            <button
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              onClick={() =>
                announceDemo(
                  view === "abastecimento"
                    ? "Novo abastecimento"
                    : "Novo deslocamento",
                )
              }
              type="button"
            >
              {view === "abastecimento"
                ? "Novo abastecimento (desativado)"
                : "Novo deslocamento (desativado)"}
            </button>
          </div>
        </section>
      )}
    </section>
  );
}
