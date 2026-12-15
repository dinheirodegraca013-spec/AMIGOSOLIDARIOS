"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";

type DemoFollowUp = {
  id: string;
  service: string;
  unit: string;
  status: "Em análise" | "Retorno pendente" | "Encaminhamento pendente";
  updatedAt: string;
  nextStep: string;
};

const demoFollowUps: readonly DemoFollowUp[] = [
  {
    id: "DEMO-01",
    service: "Apoio familiar — exemplo fictício",
    unit: "Unidade demonstrativa Norte",
    status: "Em análise",
    updatedAt: "10/12/2026 · data fictícia",
    nextStep: "Revisão humana pendente",
  },
  {
    id: "DEMO-02",
    service: "Acompanhamento social — exemplo fictício",
    unit: "Unidade demonstrativa Central",
    status: "Retorno pendente",
    updatedAt: "12/12/2026 · data fictícia",
    nextStep: "Aguardar retorno autorizado",
  },
  {
    id: "DEMO-03",
    service: "Encaminhamento a serviço — exemplo fictício",
    unit: "Unidade demonstrativa Sul",
    status: "Encaminhamento pendente",
    updatedAt: "13/12/2026 · data fictícia",
    nextStep: "Confirmar unidade responsável",
  },
];

const statusFilters = [
  "Todos",
  "Em análise",
  "Retorno pendente",
  "Encaminhamento pendente",
] as const;

export function M19PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [statusFilter, setStatusFilter] =
    useState<(typeof statusFilters)[number]>("Todos");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const visibleFollowUps = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return demoFollowUps.filter((item) => {
      const matchesStatus =
        statusFilter === "Todos" || item.status === statusFilter;
      const searchable =
        `${item.id} ${item.service} ${item.unit} ${item.status} ${item.nextStep}`.toLocaleLowerCase(
          "pt-BR",
        );
      return matchesStatus && searchable.includes(normalizedQuery);
    });
  }, [query, statusFilter]);

  const selected = demoFollowUps.find((item) => item.id === selectedId);

  function resetFilters() {
    setStatusFilter("Todos");
    setQuery("");
    setSelectedId(null);
    setNotice("Filtros demonstrativos limpos.");
  }

  function previewAction(label: string) {
    setNotice(
      `${label}: disponível somente como prévia. Nenhuma pessoa, elegibilidade ou benefício foi registrado.`,
    );
  }

  return (
    <section aria-labelledby="m19-screen-title" className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h2 className="mt-1 text-2xl font-semibold" id="m19-screen-title">
          {module.name}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Acompanhe exemplos de solicitações por etapa. Esta demonstração não
          identifica famílias e não decide prioridade, elegibilidade ou
          concessão.
        </p>
      </header>

      <div
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-semibold">
          Demonstração candidata — sem operação real
        </p>
        <p className="mt-1 leading-6">
          Dados inteiramente fictícios. Não informe nomes, documentos, endereço
          ou qualquer dado pessoal. Não há conexão com banco ou serviços; nada é
          persistido. Decisões assistenciais e salvaguardas aguardam
          homologação.
        </p>
      </div>

      <section
        aria-label="Resumo demonstrativo"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[
          ["Acompanhamentos na amostra", String(demoFollowUps.length)],
          [
            "Em análise humana",
            String(
              demoFollowUps.filter((item) => item.status === "Em análise")
                .length,
            ),
          ],
          [
            "Retornos pendentes",
            String(
              demoFollowUps.filter((item) => item.status === "Retorno pendente")
                .length,
            ),
          ],
          ["Elegibilidade ou benefícios", "Não calculados"],
        ].map(([label, value]) => (
          <article
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={label}
          >
            <h3 className="text-sm font-medium text-slate-600">{label}</h3>
            <p className="mt-2 text-xl font-semibold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">
              Amostra sintética; não é indicador institucional
            </p>
          </article>
        ))}
      </section>

      <section
        aria-labelledby="m19-followups-title"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold" id="m19-followups-title">
                Acompanhamentos fictícios
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Filtre os exemplos locais; nenhuma solicitação real é
                consultada.
              </p>
            </div>
            <button
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              onClick={resetFilters}
              type="button"
            >
              Limpar filtros
            </button>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(14rem,0.7fr)]">
            <div>
              <label
                className="mb-1 block text-sm font-medium text-slate-700"
                htmlFor="m19-search"
              >
                Pesquisar nos exemplos
              </label>
              <input
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                id="m19-search"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedId(null);
                }}
                placeholder="Código, serviço, unidade ou situação"
                type="search"
                value={query}
              />
            </div>
            <div>
              <label
                className="mb-1 block text-sm font-medium text-slate-700"
                htmlFor="m19-status-filter"
              >
                Situação demonstrativa
              </label>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                id="m19-status-filter"
                onChange={(event) => {
                  setStatusFilter(
                    event.target.value as (typeof statusFilters)[number],
                  );
                  setSelectedId(null);
                }}
                value={statusFilter}
              >
                {statusFilters.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <caption className="sr-only">
              Lista de acompanhamentos sintéticos do protótipo M19
            </caption>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Código demonstrativo
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Serviço
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Unidade fictícia
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Etapa
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Atualização
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleFollowUps.map((item) => (
                <tr key={item.id}>
                  <th
                    className="px-4 py-4 font-medium text-slate-900"
                    scope="row"
                  >
                    {item.id}
                  </th>
                  <td className="px-4 py-4 text-slate-700">{item.service}</td>
                  <td className="px-4 py-4 text-slate-700">{item.unit}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{item.updatedAt}</td>
                  <td className="px-4 py-4 text-right">
                    <button
                      aria-expanded={selectedId === item.id}
                      aria-label={`${selectedId === item.id ? "Ocultar" : "Ver"} detalhes de ${item.id}`}
                      className="rounded-md px-2 py-1 font-medium text-emerald-800 underline decoration-emerald-300 underline-offset-2 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                      onClick={() =>
                        setSelectedId(selectedId === item.id ? null : item.id)
                      }
                      type="button"
                    >
                      {selectedId === item.id ? "Fechar" : "Detalhes"}
                    </button>
                  </td>
                </tr>
              ))}
              {visibleFollowUps.length === 0 && (
                <tr>
                  <td
                    className="px-4 py-10 text-center text-slate-600"
                    colSpan={6}
                  >
                    Nenhum exemplo corresponde aos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p
          aria-live="polite"
          className="border-t border-slate-100 px-4 py-3 text-sm text-slate-600"
          role="status"
        >
          {visibleFollowUps.length} de {demoFollowUps.length} exemplos fictícios
          visíveis.
        </p>
      </section>

      {selected && (
        <section
          aria-labelledby="m19-selected-title"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"
        >
          <h3
            className="font-semibold text-emerald-950"
            id="m19-selected-title"
          >
            Detalhes de {selected.id} — registro demonstrativo
          </h3>
          <p className="mt-2 text-sm text-emerald-950">
            Próxima etapa ilustrativa: {selected.nextStep}. A tela não altera o
            status nem encaminha o caso.
          </p>
          <button
            className="mt-3 rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            onClick={() => previewAction("Ação de acompanhamento")}
            type="button"
          >
            Pré-visualizar ação (desativada)
          </button>
        </section>
      )}

      <section
        aria-label="Próximas etapas institucionais"
        className="grid gap-3 lg:grid-cols-2"
      >
        {[
          [
            "Núcleo familiar",
            "Vincular familiares depende de finalidade, campos mínimos, consentimento/base legal e salvaguardas homologadas.",
          ],
          [
            "Análise de benefício",
            "A elegibilidade e a concessão exigem critérios institucionais explícitos e revisão humana; não são calculadas nesta demonstração.",
          ],
          [
            "Acesso entre unidades",
            "Liberação caso a caso requer autorização, pessoa responsável, motivo, prazo e trilha de auditoria.",
          ],
          [
            "Crianças e adolescentes",
            "Dados de menores seguem bloqueados até a definição de salvaguardas, acesso e retenção aprovados.",
          ],
        ].map(([title, description]) => (
          <article
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={title}
          >
            <h3 className="font-semibold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {description}
            </p>
          </article>
        ))}
      </section>

      {notice && (
        <p
          aria-live="polite"
          className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-950"
          role="status"
        >
          {notice}
        </p>
      )}
    </section>
  );
}
