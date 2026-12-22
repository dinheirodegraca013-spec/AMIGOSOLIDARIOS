"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { TextInput } from "../../../components/ui/fields";

type View = "overview" | "requests" | "journey" | "limits" | "draft";

const views: { id: View; label: string }[] = [
  { id: "overview", label: "Visão geral" },
  { id: "requests", label: "Solicitações demonstrativas" },
  { id: "journey", label: "Etapas do serviço" },
  { id: "limits", label: "Escopo e limites" },
  { id: "draft", label: "Rascunho curricular (proposta)" },
];

const emptyDraft = {
  education: "",
  training: "",
  interest: "",
  experience: "",
  availability: "",
  courses: "",
};

const draftFields = [
  { id: "education", label: "Escolaridade" },
  { id: "training", label: "Formação" },
  { id: "interest", label: "Área de interesse" },
  { id: "experience", label: "Experiência" },
  { id: "availability", label: "Disponibilidade" },
  { id: "courses", label: "Cursos" },
] as const;

const sampleRequests = [
  {
    id: "DEMO-001",
    area: "Administração",
    status: "Cadastro central reutilizado",
    stage: "Dados F03 recebidos",
  },
  {
    id: "DEMO-002",
    area: "Serviços gerais",
    status: "Aguardando revisão de escopo",
    stage: "Complementos não habilitados",
  },
  {
    id: "DEMO-003",
    area: "Comércio",
    status: "Sem encaminhamento real",
    stage: "Oportunidade demonstrativa",
  },
];

const journey = [
  {
    title: "Localizar cadastro central",
    detail: "Pesquisar antes de iniciar; reutilizar a ficha existente.",
    state: "Escopo recebido",
  },
  {
    title: "Registrar solicitação F03",
    detail: "Data, indicação, nome, endereço, bairro, nascimento e telefone.",
    state: "Demonstração apenas",
  },
  {
    title: "Complementar perfil de empregabilidade",
    detail: "Campos adicionais e suas finalidades ainda dependem de aprovação.",
    state: "Proposto · bloqueado",
  },
  {
    title: "Identificar oportunidade e encaminhar",
    detail: "Sem contato com empresas ou compartilhamento de currículos.",
    state: "Desativado",
  },
  {
    title: "Acompanhar retorno e resultado",
    detail: "Entrevista e contratação não são registradas nem contabilizadas.",
    state: "Desativado",
  },
];

const metrics = [
  {
    label: "Solicitações exibidas",
    value: "3",
    note: "Amostra fictícia, sem pessoas identificáveis",
  },
  {
    label: "Currículos armazenados",
    value: "0",
    note: "Upload e armazenamento não existem nesta demonstração",
  },
  {
    label: "Encaminhamentos externos",
    value: "0",
    note: "Nenhuma empresa ou destinatário está conectado",
  },
  {
    label: "Contratações confirmadas",
    value: "0",
    note: "Não há confirmação nem apuração institucional",
  },
];

export function M36PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [view, setView] = useState<View>("overview");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null,
  );
  const [draft, setDraft] = useState(emptyDraft);

  const filteredRequests = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    if (!term) return sampleRequests;
    return sampleRequests.filter((request) =>
      Object.values(request).some((value) =>
        value.toLocaleLowerCase("pt-BR").includes(term),
      ),
    );
  }, [query]);
  const selectedRequest = filteredRequests.find(
    (request) => request.id === selectedRequestId,
  );

  function exportSyntheticExamples() {
    const rows = [
      ["Referência demonstrativa", "Área fictícia", "Situação", "Etapa"],
      ...filteredRequests.map((request) => [
        request.id,
        request.area,
        request.status,
        request.stage,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((value) => `"${value.replaceAll('"', '""')}"`).join(","),
      )
      .join("\r\n");
    const objectUrl = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "sigs-m36-exemplos-sinteticos.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
    const count = filteredRequests.length;
    const exportedLabel =
      count === 1
        ? "exemplo sintético exportado"
        : "exemplos sintéticos exportados";
    setNotice(
      `${count} ${exportedLabel} neste dispositivo. Nenhum dado real foi incluído.`,
    );
  }

  return (
    <section className="space-y-6" aria-labelledby="m36-title">
      <div
        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        role="note"
      >
        <strong>Protótipo demonstrativo — SIGS 2.2 proposto.</strong> Use apenas
        os exemplos sintéticos desta tela. Não insira dados pessoais, não anexe
        currículos e não contate empresas.
      </div>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            id="m36-title"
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

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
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
        Indicadores estáticos de demonstração; não representam dados ou
        resultados da instituição.
      </p>

      <nav className="flex flex-wrap gap-2" aria-label="Seções do módulo M36">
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
          className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-950"
          role="status"
          aria-live="polite"
        >
          {notice}
        </p>
      )}

      {view === "overview" ? (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Resumo da demonstração</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Formulário recebido
                </dt>
                <dd className="mt-1 text-sm leading-6 text-slate-700">
                  F03 — sete campos informados pela equipe; os dados de
                  identidade devem vir do cadastro central.
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Complementos de M36
                </dt>
                <dd className="mt-1 text-sm leading-6 text-slate-700">
                  Escolaridade, formação, interesse, experiência,
                  disponibilidade e cursos são propostas, não campos ativos.
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Documentos
                </dt>
                <dd className="mt-1 text-sm leading-6 text-slate-700">
                  Nenhum currículo ou documento é recebido, mostrado ou enviado.
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Integração
                </dt>
                <dd className="mt-1 text-sm leading-6 text-slate-700">
                  Sem API, banco de dados, persistência ou serviço externo.
                </dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                variant="custom"
                type="button"
                disabled
                aria-describedby="m36-action-limit"
                className="cursor-not-allowed rounded-lg bg-slate-200 px-3 py-2 text-sm font-medium text-slate-500"
              >
                Anexar currículo (desativado)
              </Button>
              <Button
                variant="custom"
                type="button"
                disabled
                aria-describedby="m36-action-limit"
                className="cursor-not-allowed rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-500"
              >
                Compartilhar com empresa (desativado)
              </Button>
            </div>
            <p id="m36-action-limit" className="mt-3 text-xs text-slate-500">
              Ações indisponíveis até aprovação institucional e implementação
              segura dos controles.
            </p>
          </article>

          <aside className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Próximas etapas previstas</h2>
            <ol className="mt-4 space-y-3">
              {journey.slice(0, 3).map((step, index) => (
                <li className="flex gap-3" key={step.title}>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{step.title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-600">
                      {step.state}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      ) : view === "requests" ? (
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
            <div>
              <h2 className="font-semibold">
                Solicitações sem identificação pessoal
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Linhas construídas para demonstração; não representam pessoas.
              </p>
              <Button
                variant="custom"
                className="mt-3 rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                onClick={exportSyntheticExamples}
                type="button"
              >
                Exportar exemplos CSV
              </Button>
            </div>
            <label className="w-full sm:max-w-xs" htmlFor="m36-request-search">
              <span className="sr-only">
                Filtrar solicitações demonstrativas
              </span>
              <TextInput
                id="m36-request-search"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedRequestId(null);
                }}
                placeholder="Filtrar exemplos"
              />
            </label>
            {query && (
              <Button
                variant="custom"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                onClick={() => {
                  setQuery("");
                  setSelectedRequestId(null);
                }}
                type="button"
              >
                Limpar busca
              </Button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">
                Solicitações sintéticas do protótipo de empregabilidade
              </caption>
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold" scope="col">
                    Referência fictícia
                  </th>
                  <th className="px-4 py-3 font-semibold" scope="col">
                    Área demonstrativa
                  </th>
                  <th className="px-4 py-3 font-semibold" scope="col">
                    Situação
                  </th>
                  <th className="px-4 py-3 font-semibold" scope="col">
                    Etapa
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td className="px-4 py-3 font-mono text-xs">
                      <Button
                        variant="custom"
                        aria-pressed={selectedRequestId === request.id}
                        className="rounded font-mono text-xs text-emerald-800 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                        onClick={() => setSelectedRequestId(request.id)}
                        type="button"
                      >
                        {request.id}
                      </Button>
                    </td>
                    <td className="px-4 py-3">{request.area}</td>
                    <td className="px-4 py-3">{request.status}</td>
                    <td className="px-4 py-3">{request.stage}</td>
                  </tr>
                ))}
                {filteredRequests.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-slate-600"
                    >
                      Nenhum exemplo corresponde ao filtro.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            {filteredRequests.length} exemplos fictícios · zero
            currículos/documentos
          </p>
          {selectedRequest && (
            <aside
              aria-live="polite"
              className="border-t border-slate-200 bg-slate-50 p-4"
              aria-label="Detalhe da solicitação fictícia"
            >
              <h3 className="font-semibold">
                {selectedRequest.id} · exemplo fictício
              </h3>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-slate-500">Área</dt>
                  <dd>{selectedRequest.area}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Situação</dt>
                  <dd>{selectedRequest.status}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Etapa</dt>
                  <dd>{selectedRequest.stage}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-slate-600">
                Detalhe apenas local; nenhum currículo, identidade ou contato é
                exibido.
              </p>
            </aside>
          )}
        </article>
      ) : view === "journey" ? (
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Fluxo conceitual de empregabilidade</h2>
          <ol className="mt-5 space-y-4">
            {journey.map((step, index) => (
              <li className="flex gap-3" key={step.title}>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1 rounded-lg border border-slate-200 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-medium">{step.title}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                      {step.state}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <Button
            variant="custom"
            type="button"
            onClick={() =>
              setNotice("Fluxo apenas visual; nenhuma etapa foi gravada.")
            }
            className="mt-5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Pré-visualizar sequência
          </Button>
        </article>
      ) : view === "draft" ? (
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Rascunho curricular fictício</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Campos complementares propostos para M36. Use somente exemplos
            fictícios. Este rascunho existe apenas na memória desta tela; sair
            ou recarregar o apaga.
          </p>
          <form
            className="mt-5 space-y-4"
            onSubmit={(event) => event.preventDefault()}
          >
            <fieldset>
              <legend className="sr-only">
                Campos propostos do rascunho curricular fictício
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {draftFields.map((field) => (
                  <div key={field.id}>
                    <label
                      htmlFor={`m36-draft-${field.id}`}
                      className="mb-1 block text-sm font-medium text-slate-800"
                    >
                      {field.label} — exemplo fictício
                    </label>
                    <TextInput
                      id={`m36-draft-${field.id}`}
                      value={draft[field.id]}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          [field.id]: event.target.value,
                        }))
                      }
                      autoComplete="off"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                    />
                  </div>
                ))}
              </div>
            </fieldset>
            <Button
              variant="custom"
              type="button"
              onClick={() => setDraft(emptyDraft)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              Limpar rascunho fictício
            </Button>
          </form>
          <section
            className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4"
            aria-labelledby="m36-draft-preview-title"
            aria-live="polite"
          >
            <h3 id="m36-draft-preview-title" className="font-medium">
              Prévia local — proposta não aprovada
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              {draftFields.map((field) => (
                <div key={field.id}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {field.label}
                  </dt>
                  <dd className="mt-1 text-sm text-slate-800">
                    {draft[field.id] || "Não preenchido"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <p className="mt-3 text-xs text-slate-600">
            Sem upload, salvamento, API, compartilhamento com empresas ou
            candidatura operacional.
          </p>
        </article>
      ) : (
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">O que falta homologar</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>
              Finalidade, necessidade e acesso para cada campo complementar.
            </li>
            <li>Guarda, retenção e eventual compartilhamento de documentos.</li>
            <li>
              Autorização específica antes de encaminhar informações a empresas.
            </li>
            <li>
              Estados, critérios, responsáveis e evidências dos resultados.
            </li>
            <li>Definição e validação das fórmulas Q261–Q270.</li>
          </ul>
          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            M36 permanece proposto. Nenhuma decisão ou operação institucional é
            presumida por esta tela.
          </div>
          <Button
            variant="custom"
            type="button"
            onClick={() =>
              setNotice(
                "Upload e compartilhamento estão desativados nesta demonstração.",
              )
            }
            className="mt-4 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Ver ações indisponíveis
          </Button>
        </article>
      )}
    </section>
  );
}
