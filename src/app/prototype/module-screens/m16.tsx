"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

type M16View = "teams" | "assignments" | "occurrences" | "gates";

const views: { id: M16View; label: string }[] = [
  { id: "teams", label: "Equipes" },
  { id: "assignments", label: "Atividades e atribuições" },
  { id: "occurrences", label: "Ocorrências" },
  { id: "gates", label: "Regras e homologação" },
];

export function M16PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [view, setView] = useState<M16View>("teams");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [teamDraft, setTeamDraft] = useState({
    team: "Equipe fictícia A",
    member: "Integrante fictício A",
    role: "Papel candidato A",
    shift: "Turno candidato A",
    qualification: "Habilitação candidata A",
    unit: "Unidade fictícia A",
    availability: "Disponibilidade candidata A",
    assignment: "Designação candidata A",
  });
  const [showTeamDraft, setShowTeamDraft] = useState(false);

  const records = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    if (!term) return module.records;
    return module.records.filter((record) =>
      Object.values(record.values).some((value) =>
        value.toLocaleLowerCase("pt-BR").includes(term),
      ),
    );
  }, [module.records, query]);

  const selectedRecord = records.find(({ id }) => id === selectedId);
  useEffect(() => {
    if (selectedId !== null && !selectedRecord) setSelectedId(null);
  }, [selectedId, selectedRecord]);

  return (
    <section className="space-y-6" aria-labelledby="m16-title">
      <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <strong>Demonstração fictícia:</strong> sem agenda, despacho,
        localização, registro de ocorrência, API ou persistência. Não insira
        dados reais.
      </div>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            id="m16-title"
            className="mt-1 text-3xl font-semibold tracking-tight"
          >
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
        </div>
        <span className="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-900">
          Proposta · homologação pendente
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {module.metrics.map((metric) => (
          <article
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={metric.label}
          >
            <p className="text-sm text-slate-600">{metric.label}</p>
            <p className="mt-1 text-xl font-semibold">{metric.value}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {metric.note}
            </p>
          </article>
        ))}
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="Seções do módulo M16">
        {views.map((item) => (
          <Button
            variant="custom"
            key={item.id}
            type="button"
            aria-pressed={view === item.id}
            onClick={() => {
              setView(item.id);
              setSelectedId(null);
              setNotice("");
            }}
            className={`rounded-lg border px-3 py-2 text-sm font-medium ${
              view === item.id
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </Button>
        ))}
      </nav>

      {notice && (
        <p
          className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-950"
          role="status"
        >
          {notice}
        </p>
      )}

      {view === "teams" && (
        <section
          aria-labelledby="m16-team-draft-title"
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <div>
            <h2 id="m16-team-draft-title" className="font-semibold">
              Rascunho local de equipe
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Campos e opções são exemplos candidatos, sem regras de aceite.
              Nada será validado, designado ou salvo.
            </p>
          </div>
          <form
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            onSubmit={(event) => {
              event.preventDefault();
              setShowTeamDraft(true);
              setNotice("Prévia local criada. Nenhuma equipe foi cadastrada.");
            }}
          >
            {(
              [
                ["team", "Equipe", ["Equipe fictícia A", "Equipe fictícia B"]],
                [
                  "member",
                  "Integrante",
                  ["Integrante fictício A", "Integrante fictício B"],
                ],
                ["role", "Papel", ["Papel candidato A", "Papel candidato B"]],
                ["shift", "Turno", ["Turno candidato A", "Turno candidato B"]],
                [
                  "qualification",
                  "Habilitação",
                  ["Habilitação candidata A", "Habilitação candidata B"],
                ],
                [
                  "unit",
                  "Unidade",
                  ["Unidade fictícia A", "Unidade fictícia B"],
                ],
                [
                  "availability",
                  "Disponibilidade",
                  [
                    "Disponibilidade candidata A",
                    "Disponibilidade candidata B",
                  ],
                ],
                [
                  "assignment",
                  "Designação",
                  ["Designação candidata A", "Designação candidata B"],
                ],
              ] as const
            ).map(([field, label, options]) => (
              <div key={field}>
                <label
                  className="mb-1 block text-sm font-medium text-slate-800"
                  htmlFor={`m16-draft-${field}`}
                >
                  {label} · candidata
                </label>
                <Select
                  className="w-full text-sm"
                  id={`m16-draft-${field}`}
                  value={teamDraft[field]}
                  onChange={(event) => {
                    setTeamDraft((current) => ({
                      ...current,
                      [field]: event.target.value,
                    }));
                    setShowTeamDraft(false);
                    setNotice("");
                  }}
                >
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </div>
            ))}
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
              <Button
                variant="custom"
                className="min-h-10 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                type="submit"
              >
                Pré-visualizar rascunho
              </Button>
              <Button
                variant="custom"
                className="min-h-10 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                onClick={() => {
                  setShowTeamDraft(false);
                  setNotice("");
                }}
                type="button"
              >
                Limpar prévia
              </Button>
            </div>
          </form>
          {showTeamDraft && (
            <dl
              className="mt-4 grid gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 sm:grid-cols-2 lg:grid-cols-4"
              aria-label="Prévia local de equipe sintética"
            >
              {Object.entries(teamDraft).map(([field, value]) => (
                <div key={field}>
                  <dt className="text-xs font-semibold uppercase text-slate-600">
                    {field === "team"
                      ? "Equipe"
                      : field === "member"
                        ? "Integrante"
                        : field === "role"
                          ? "Papel"
                          : field === "shift"
                            ? "Turno"
                            : field === "qualification"
                              ? "Habilitação"
                              : field === "unit"
                                ? "Unidade"
                                : field === "availability"
                                  ? "Disponibilidade"
                                  : "Designação"}
                  </dt>
                  <dd className="mt-1 text-sm text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}

      {view === "teams" || view === "assignments" ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
            <div>
              <h2 className="font-semibold">
                {view === "teams"
                  ? "Equipes demonstrativas"
                  : "Atribuições propostas"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Exemplos sintéticos; nenhum serviço externo será acionado.
              </p>
            </div>
            <div className="w-full sm:max-w-xs">
              <label className="sr-only" htmlFor="m16-example-filter">
                Filtrar equipes e atividades de exemplo
              </label>
              <TextInput
                id="m16-example-filter"
                className="w-full text-sm"
                type="search"
                value={query}
                onChange={(event) => {
                  const nextQuery = event.target.value;
                  const term = nextQuery.trim().toLocaleLowerCase("pt-BR");
                  const nextRecords = term
                    ? module.records.filter((record) =>
                        Object.values(record.values).some((value) =>
                          value.toLocaleLowerCase("pt-BR").includes(term),
                        ),
                      )
                    : module.records;

                  setQuery(nextQuery);
                  setSelectedId((currentId) =>
                    nextRecords.some((record) => record.id === currentId)
                      ? currentId
                      : null,
                  );
                }}
                placeholder="Filtrar exemplos"
              />
              {query && (
                <Button
                  variant="custom"
                  className="mt-2 rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                  onClick={() => {
                    setQuery("");
                    setSelectedId(null);
                  }}
                  type="button"
                >
                  Limpar busca
                </Button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <caption className="sr-only">
                Equipes e atividades externas fictícias do protótipo M16
              </caption>
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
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
                    Detalhes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => {
                  const expanded = selectedId === record.id;
                  return (
                    <tr
                      key={record.id}
                      className={expanded ? "bg-emerald-50/60" : undefined}
                    >
                      {module.columns.map((column) => (
                        <td className="px-4 py-3 align-top" key={column.id}>
                          {record.values[column.id] ?? "—"}
                        </td>
                      ))}
                      <td className="px-4 py-3 align-top">
                        <Button
                          variant="custom"
                          type="button"
                          className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                          aria-expanded={expanded}
                          aria-controls={
                            expanded
                              ? "m16-selected-example-details"
                              : undefined
                          }
                          aria-label={`${expanded ? "Fechar" : "Ver detalhes de"} ${record.values.team ?? "equipe demonstrativa"}`}
                          onClick={() =>
                            setSelectedId((currentId) =>
                              currentId === record.id ? null : record.id,
                            )
                          }
                        >
                          {expanded ? "Fechar" : "Ver exemplo"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {records.length === 0 && (
                  <tr>
                    <td
                      className="px-4 py-8 text-center text-slate-600"
                      colSpan={module.columns.length + 1}
                    >
                      Nenhum exemplo corresponde ao filtro.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p
            className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500"
            aria-live="polite"
          >
            {records.length} exemplos fictícios · sem atribuições operacionais
          </p>
        </div>
      ) : view === "occurrences" ? (
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">
            Ocorrências — fluxo ainda não homologado
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Campos, responsáveis, acesso, retenção e vínculo da ocorrência com a
            atividade precisam ser definidos antes de qualquer registro real.
            Esta demonstração não oferece formulário de ocorrência.
          </p>
          <Button
            variant="custom"
            type="button"
            className="mt-4 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
            onClick={() =>
              setNotice(
                "Ação demonstrativa: nenhuma ocorrência foi criada ou salva.",
              )
            }
          >
            Ver aviso do fluxo
          </Button>
        </article>
      ) : (
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">
            Regras a homologar antes do uso institucional
          </h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-700">
            {module.flow.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </article>
      )}

      {selectedRecord && (
        <aside
          id="m16-selected-example-details"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"
          aria-live="polite"
        >
          <h2 className="font-semibold">Detalhes do exemplo selecionado</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {module.columns.map((column) => (
              <div key={column.id}>
                <dt className="text-xs font-semibold uppercase text-slate-600">
                  {column.label}
                </dt>
                <dd className="mt-1 text-sm text-slate-900">
                  {selectedRecord.values[column.id] ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
          <Button
            variant="custom"
            type="button"
            className="mt-4 rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900"
            onClick={() =>
              setNotice(
                "Este registro é fictício e existe apenas na demonstração.",
              )
            }
          >
            Confirmar visualização
          </Button>
        </aside>
      )}

      <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        {module.notice ?? "Uso institucional bloqueado até homologação."}
      </p>
    </section>
  );
}
