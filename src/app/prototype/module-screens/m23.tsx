"use client";

import { type KeyboardEvent, useMemo, useRef, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

type CourseExample = {
  id: string;
  title: string;
  area: string;
  format: string;
  workload: string;
  state: string;
  description: string;
};

type M23Tab = "catalog" | "classes" | "gates";

const courseExamples: readonly CourseExample[] = [
  {
    id: "course-demo-digital",
    title: "Introdução digital — exemplo fictício",
    area: "Formação digital",
    format: "Formato a definir",
    workload: "Carga horária não definida",
    state: "Exemplo de proposta",
    description:
      "Rótulo ilustrativo para demonstrar o catálogo. Não é oferta aprovada nem calendário de curso.",
  },
  {
    id: "course-demo-career",
    title: "Preparação profissional — exemplo fictício",
    area: "Preparação profissional",
    format: "Formato a definir",
    workload: "Carga horária não definida",
    state: "Exemplo de proposta",
    description:
      "Rótulo ilustrativo para demonstrar como uma proposta pode ser revisada antes de qualquer divulgação.",
  },
];

const areas = [
  "Todas as áreas",
  ...new Set(courseExamples.map((item) => item.area)),
];

const gateDescriptions = [
  "Aprovar escopo, público e responsável por cada curso antes de publicar uma oferta.",
  "Definir calendário, local ou formato, capacidade e equipe responsável antes de planejar uma turma real.",
  "Homologar finalidade e coleta mínima de dados de participantes; este protótipo não solicita dados pessoais.",
  "Definir salvaguardas para crianças e adolescentes antes de matrícula ou frequência.",
  "Aprovar critérios de presença, conclusão e certificação; emissão de certificados não está disponível.",
  "Concluir autorização institucional, privacidade, acesso e testes integrados antes de uso operacional.",
];

const tabs: ReadonlyArray<{ id: M23Tab; label: string }> = [
  { id: "catalog", label: "Catálogo demonstrativo" },
  { id: "classes", label: "Planejamento de turmas" },
  { id: "gates", label: "Decisões e homologação" },
];

export function M23PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [activeTab, setActiveTab] = useState<M23Tab>("catalog");
  const tabRefs = useRef<Record<M23Tab, HTMLButtonElement | null>>({
    catalog: null,
    classes: null,
    gates: null,
  });
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("Todas as áreas");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [planningPreview, setPlanningPreview] = useState(false);

  const visibleCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return courseExamples.filter((course) => {
      const matchesArea = area === "Todas as áreas" || course.area === area;
      const matchesQuery =
        !normalizedQuery ||
        `${course.title} ${course.area} ${course.description}`
          .toLocaleLowerCase("pt-BR")
          .includes(normalizedQuery);
      return matchesArea && matchesQuery;
    });
  }, [area, query]);

  const selectedCourse = courseExamples.find(
    (course) => course.id === selectedId,
  );

  function changeTab(tab: M23Tab) {
    setActiveTab(tab);
    setSelectedId(null);
    setPlanningPreview(false);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight")
      nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === "ArrowLeft")
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = tabs[nextIndex].id;
    changeTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  }

  return (
    <section aria-labelledby="m23-screen-title" className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1
          className="mt-1 text-3xl font-semibold tracking-tight"
          id="m23-screen-title"
        >
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
      </header>

      <div
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-semibold">
          Protótipo de proposta — não representa oferta institucional
        </p>
        <p className="mt-1 leading-6">
          Exemplos totalmente fictícios. Não há cadastro de estudantes, coleta
          de dados, matrícula, frequência, avaliação ou emissão de certificados.
          Nenhum dado é enviado ou salvo.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {module.metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={metric.label}
          >
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {metric.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{metric.note}</p>
          </article>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white">
        <div
          role="tablist"
          aria-label="Seções de cursos e educação"
          className="flex gap-2 overflow-x-auto border-b border-slate-200 p-3"
        >
          {tabs.map((tab) => (
            <Button
              variant="custom"
              aria-controls={`m23-panel-${tab.id}`}
              aria-selected={activeTab === tab.id}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${activeTab === tab.id ? "bg-emerald-800 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}
              id={`m23-tab-${tab.id}`}
              key={tab.id}
              onClick={() => changeTab(tab.id)}
              onKeyDown={handleTabKeyDown}
              ref={(element) => {
                tabRefs.current[tab.id] = element;
              }}
              role="tab"
              tabIndex={activeTab === tab.id ? 0 : -1}
              type="button"
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {
          <div
            aria-labelledby="m23-tab-catalog"
            className="p-4 sm:p-5"
            hidden={activeTab !== "catalog"}
            id="m23-panel-catalog"
            role="tabpanel"
          >
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(14rem,0.65fr)] md:items-end">
              <label className="block text-sm font-medium" htmlFor="m23-search">
                Pesquisar exemplos fictícios
                <TextInput
                  autoComplete="off"
                  className="mt-1 font-normal"
                  fieldSize="small"
                  id="m23-search"
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSelectedId(null);
                  }}
                  placeholder="Nome ou área temática"
                  type="search"
                  value={query}
                />
              </label>
              <label className="block text-sm font-medium" htmlFor="m23-area">
                Área demonstrativa
                <Select
                  className="mt-1 font-normal"
                  fieldSize="small"
                  id="m23-area"
                  onChange={(event) => {
                    setArea(event.target.value);
                    setSelectedId(null);
                  }}
                  value={area}
                >
                  {areas.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </label>
            </div>

            {query && (
              <Button
                variant="custom"
                className="mt-3 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                onClick={() => {
                  setQuery("");
                  setSelectedId(null);
                }}
                type="button"
              >
                Limpar pesquisa
              </Button>
            )}

            <p aria-live="polite" className="mt-4 text-sm text-slate-600">
              {visibleCourses.length}{" "}
              {visibleCourses.length === 1 ? "exemplo" : "exemplos"} de catálogo{" "}
              {visibleCourses.length === 1 ? "visível" : "visíveis"} · sem
              cursos reais
            </p>

            {visibleCourses.length > 0 ? (
              <ul
                aria-label="Propostas fictícias de curso"
                className="mt-3 grid list-none gap-3 p-0 lg:grid-cols-2"
              >
                {visibleCourses.map((course) => (
                  <li
                    className="rounded-xl border border-slate-200 p-4"
                    key={course.id}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="font-semibold text-slate-900">
                        {course.title}
                      </h2>
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                        {course.state}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {course.description}
                    </p>
                    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                      <div>
                        <dt className="text-xs text-slate-500">
                          Área (exemplo)
                        </dt>
                        <dd>{course.area}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Formato</dt>
                        <dd>{course.format}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Duração</dt>
                        <dd>{course.workload}</dd>
                      </div>
                    </dl>
                    <Button
                      variant="custom"
                      aria-label={`${selectedId === course.id ? "Fechar detalhes de" : "Revisar proposta"} ${course.title}`}
                      aria-pressed={selectedId === course.id}
                      className="mt-4 rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                      onClick={() =>
                        setSelectedId(
                          selectedId === course.id ? null : course.id,
                        )
                      }
                      type="button"
                    >
                      {selectedId === course.id
                        ? "Fechar detalhes"
                        : "Revisar proposta"}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
                Nenhum exemplo corresponde à pesquisa. Limpe o filtro para ver
                as propostas fictícias.
              </p>
            )}

            {selectedCourse &&
              visibleCourses.some(
                (course) => course.id === selectedCourse.id,
              ) && (
                <aside
                  aria-live="polite"
                  className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
                >
                  <h3 className="font-semibold">
                    Revisão da proposta: {selectedCourse.title}
                  </h3>
                  <p className="mt-1">
                    Antes de qualquer oferta, é necessário aprovar escopo,
                    público, calendário, capacidade, equipe, critérios
                    educacionais e salvaguardas.
                  </p>
                  <p className="mt-2 text-xs">
                    Esta interação só expande uma informação local; não cria ou
                    publica um curso.
                  </p>
                </aside>
              )}
          </div>
        }

        {
          <div
            aria-labelledby="m23-tab-classes"
            className="p-4 sm:p-5"
            hidden={activeTab !== "classes"}
            id="m23-panel-classes"
            role="tabpanel"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Planejamento de turma</h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
                  A estrutura abaixo ajuda a revisar decisões necessárias. Não
                  há turma ativa, calendário, vagas, instrutores designados nem
                  estudantes cadastrados.
                </p>
              </div>
              <Button
                variant="custom"
                aria-pressed={planningPreview}
                className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                onClick={() => setPlanningPreview(!planningPreview)}
                type="button"
              >
                {planningPreview
                  ? "Ocultar revisão"
                  : "Pré-visualizar planejamento"}
              </Button>
            </div>
            <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[38rem] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Turma
                    </th>
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Período
                    </th>
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Capacidade
                    </th>
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Situação
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-4 font-medium">
                      Nenhuma turma operacional
                    </td>
                    <td className="px-4 py-4 text-slate-600">Não definido</td>
                    <td className="px-4 py-4 text-slate-600">Não definido</td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                        Planejamento pendente
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {planningPreview && (
              <div
                aria-live="polite"
                className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
              >
                {[
                  "Curso aprovado e responsável definido",
                  "Calendário e local/formato homologados",
                  "Capacidade e equipe revisadas",
                  "Critérios de inscrição aprovados",
                  "Proteção de dados e salvaguardas verificadas",
                  "Critérios de presença e conclusão definidos",
                ].map((item) => (
                  <div
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm"
                    key={item}
                  >
                    <span
                      className="mr-2 inline-block h-2 w-2 rounded-full bg-amber-500"
                      aria-hidden="true"
                    />
                    {item} · pendente
                  </div>
                ))}
              </div>
            )}
            <p className="mt-4 text-xs text-slate-500">
              A pré-visualização não registra turma, data, capacidade ou
              responsável.
            </p>
          </div>
        }

        {
          <div
            aria-labelledby="m23-tab-gates"
            className="p-4 sm:p-5"
            hidden={activeTab !== "gates"}
            id="m23-panel-gates"
            role="tabpanel"
          >
            <h2 className="text-lg font-semibold">
              Decisões que antecedem uso institucional
            </h2>
            <ol className="mt-4 grid gap-3 lg:grid-cols-2">
              {gateDescriptions.map((description, index) => (
                <li
                  className="rounded-xl border border-slate-200 p-4"
                  key={description}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                    Gate {index + 1} · pendente
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {description}
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              Referências registradas no escopo: {module.flow.length} etapas de
              revisão. Elas orientam o planejamento e não representam aprovações
              já concedidas.
            </p>
          </div>
        }
      </div>

      <aside
        className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
        role="note"
      >
        <h2 className="font-semibold">Limites e privacidade</h2>
        <p className="mt-1 leading-6">
          A demonstração usa somente exemplos sintéticos no código. Não informe
          nomes, contatos ou outros dados de estudantes, especialmente crianças
          e adolescentes. Matrículas, frequência, avaliação, certificados,
          pagamentos e notificações não estão conectados. A aprovação
          institucional e os controles de privacidade são pré-requisitos para
          implementação operacional.
        </p>
      </aside>
    </section>
  );
}
