"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { TextInput } from "../../../components/ui/fields";

type View = "overview" | "sources" | "review" | "governance";

const views: { id: View; label: string }[] = [
  { id: "overview", label: "Painel demonstrativo" },
  { id: "sources", label: "Fontes e finalidades" },
  { id: "review", label: "Revisão humana" },
  { id: "governance", label: "Governança e riscos" },
];

const reportExamples = [
  {
    id: "DEMO-ANALISE-01",
    title: "Resumo agregado de solicitações",
    source: "Nenhuma — exemplo sem dados",
    state: "Não gerado",
  },
  {
    id: "DEMO-ANALISE-02",
    title: "Tendências operacionais por período",
    source: "Nenhuma — exemplo sem dados",
    state: "Não gerado",
  },
  {
    id: "DEMO-ANALISE-03",
    title: "Indicadores de acompanhamento",
    source: "Nenhuma — exemplo sem dados",
    state: "Não gerado",
  },
];

const sourceRows = [
  {
    name: "Cadastro central",
    purpose: "Não definida",
    status: "Não autorizado nem conectado",
  },
  {
    name: "Registros de atendimento",
    purpose: "Não definida",
    status: "Não autorizado nem conectado",
  },
  {
    name: "Dados clínicos ou prontuários",
    purpose: "Fora do escopo habilitado",
    status: "Bloqueado",
  },
];

const reviewSteps = [
  {
    title: "Definir finalidade e escopo",
    detail:
      "A instituição deve aprovar finalidade, responsáveis e campos necessários.",
    state: "Pendente",
  },
  {
    title: "Revisar uma saída demonstrativa",
    detail:
      "Nenhuma saída foi gerada. Uma revisão futura deve ser humana, registrada e contestável.",
    state: "Desativado",
  },
  {
    title: "Decidir e agir fora da ferramenta",
    detail:
      "A IA não decide elegibilidade, prioridade, benefício, atendimento ou encaminhamento.",
    state: "Não automatizado",
  },
];

export function M35PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [view, setView] = useState<View>("overview");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const filteredReports = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    if (!term) return reportExamples;
    return reportExamples.filter((report) =>
      Object.values(report).some((value) =>
        value.toLocaleLowerCase("pt-BR").includes(term),
      ),
    );
  }, [query]);

  return (
    <section aria-labelledby="m35-title" className="space-y-6">
      <div
        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        role="note"
      >
        <strong>Demonstração — IA desativada.</strong> Esta tela não conecta
        modelos, fontes ou serviços. Os exemplos são fictícios; não insira dados
        pessoais, clínicos ou institucionais.
      </div>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m35-title"
          >
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Painel demonstrativo de governança para futuras análises gerenciais.
            Nenhum relatório ou processamento existe nesta versão.
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-900">
          Desativado · homologação pendente
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
      <p className="-mt-3 text-xs text-slate-600">
        Valores estáticos do protótipo; não são indicadores calculados.
      </p>

      <nav className="flex flex-wrap gap-2" aria-label="Seções do módulo M35">
        {views.map((item) => (
          <Button
            variant="custom"
            key={item.id}
            type="button"
            aria-pressed={view === item.id}
            onClick={() => {
              setView(item.id);
              setNotice("");
            }}
            className={`rounded-lg border px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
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
          aria-live="polite"
          className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-950"
          role="status"
        >
          {notice}
        </p>
      )}

      {view === "overview" && (
        <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
          <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-5">
              <div>
                <h2 className="font-semibold">Relatórios demonstrativos</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Exemplos estáticos; nenhum relatório foi produzido.
                </p>
              </div>
              <div className="w-full text-sm font-medium sm:w-auto">
                <label htmlFor="m35-report-search">Buscar exemplo</label>
                <div className="mt-1 flex gap-2">
                  <TextInput
                    autoComplete="off"
                    className="block min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 font-normal sm:w-64"
                    id="m35-report-search"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Ex.: solicitações"
                    type="search"
                    value={query}
                  />
                  {query && (
                    <Button
                      variant="custom"
                      className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                      onClick={() => setQuery("")}
                      type="button"
                    >
                      Limpar busca
                    </Button>
                  )}
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  Exemplos fictícios de relatórios, sem dados conectados
                </caption>
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Exemplo</th>
                    <th className="px-4 py-3 font-semibold">Fonte</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredReports.map((report) => (
                    <tr key={report.id}>
                      <td className="px-4 py-4">
                        <span className="block font-medium">
                          {report.title}
                        </span>
                        <span className="text-xs text-slate-500">
                          {report.id}
                        </span>
                      </td>
                      <td className="px-4 py-4">{report.source}</td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                          {report.state}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredReports.length === 0 && (
                    <tr>
                      <td
                        className="px-4 py-8 text-center text-slate-500"
                        colSpan={3}
                      >
                        Nenhum exemplo fictício corresponde à busca.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p
              aria-live="polite"
              className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500"
            >
              {filteredReports.length} de {reportExamples.length} exemplos; a
              busca atua somente nesta tela.
            </p>
          </article>

          <aside className="space-y-4">
            <article className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">Controles indisponíveis</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Conexão de fontes, processamento, exportação e publicação não
                estão habilitados.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="custom"
                  className="cursor-not-allowed rounded-lg bg-emerald-800 px-3 py-2 text-sm font-semibold text-white opacity-50"
                  disabled
                  type="button"
                >
                  Gerar análise · desativado
                </Button>
                <Button
                  variant="custom"
                  className="cursor-not-allowed rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium opacity-50"
                  disabled
                  type="button"
                >
                  Conectar fonte · desativado
                </Button>
              </div>
            </article>
            <article className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">Resumo de segurança</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>• Nenhum modelo ou provedor configurado</li>
                <li>• Sem acesso a banco ou arquivos</li>
                <li>• Sem prompts, saídas ou armazenamento</li>
                <li>• Nenhuma decisão automatizada</li>
              </ul>
            </article>
          </aside>
        </div>
      )}

      {view === "sources" && (
        <section className="space-y-5">
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Fontes e finalidade</h2>
            <p className="mt-1 text-sm text-slate-600">
              Esta lista é uma revisão de escopo. Não consulta nem representa
              conexões existentes.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  Fontes candidatas sem conexão
                </caption>
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Fonte candidata</th>
                    <th className="px-4 py-3 font-semibold">Finalidade</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sourceRows.map((row) => (
                    <tr key={row.name}>
                      <td className="px-4 py-4 font-medium">{row.name}</td>
                      <td className="px-4 py-4">{row.purpose}</td>
                      <td className="px-4 py-4">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button
              variant="custom"
              className="mt-4 cursor-not-allowed rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium opacity-50"
              disabled
              type="button"
            >
              Autorizar fonte · indisponível
            </Button>
          </article>
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Qualquer futura fonte exige finalidade aprovada, necessidade
            demonstrada, minimização, base legal, retenção, controle de acesso e
            avaliação de privacidade e segurança.
          </p>
        </section>
      )}

      {view === "review" && (
        <section className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-3">
            {reviewSteps.map((step, index) => (
              <article
                className="rounded-xl border border-slate-200 bg-white p-5"
                key={step.title}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Etapa {index + 1} · {step.state}
                </p>
                <h2 className="mt-2 font-semibold">{step.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {step.detail}
                </p>
              </article>
            ))}
          </div>
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Amostra sem saída de IA</h2>
            <p className="mt-2 text-sm text-slate-600">
              Não existe texto gerado para aprovar, rejeitar ou encaminhar. A
              revisão humana é um requisito futuro, não uma ação disponível
              nesta demonstração.
            </p>
            <Button
              variant="custom"
              className="mt-4 cursor-not-allowed rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold text-white opacity-50"
              disabled
              type="button"
            >
              Registrar revisão · desativado
            </Button>
          </article>
        </section>
      )}

      {view === "governance" && (
        <section className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Gates antes de qualquer piloto</h2>
            <ol className="mt-4 space-y-3 text-sm text-slate-700">
              {module.flow.map((step, index) => (
                <li className="flex gap-3" key={step}>
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </article>
          <aside className="space-y-4">
            <article className="rounded-xl border border-red-200 bg-red-50 p-5">
              <h2 className="font-semibold text-red-950">Usos proibidos</h2>
              <ul className="mt-3 space-y-2 text-sm text-red-900">
                <li>
                  • Decidir elegibilidade, atendimento, benefício ou prioridade
                </li>
                <li>
                  • Perfilamento ou inferência de características pessoais
                </li>
                <li>• Usar dados assistenciais para finalidade eleitoral</li>
              </ul>
            </article>
            <Button
              variant="custom"
              className="rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              onClick={() =>
                setNotice(
                  "Nenhum gate foi aprovado. Fontes, processamento e uso institucional continuam desativados.",
                )
              }
              type="button"
            >
              Mostrar situação dos gates
            </Button>
          </aside>
        </section>
      )}
    </section>
  );
}
