"use client";

import { useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";

const sections = [
  {
    id: "intake",
    title: "Entrada F04 / F06",
    summary:
      "F04 Psicologia presencial e F06 Psicologia Home Care são referências de formulário. Esta tela não solicita nem exibe dados da pessoa.",
    gate: "Homologar finalidade e campos mínimos com a instituição.",
  },
  {
    id: "clinical-model",
    title: "Avaliação e plano",
    summary:
      "Estrutura clínica ainda não definida. Nenhuma avaliação, hipótese, plano ou orientação é mostrada nesta demonstração.",
    gate: "Revisão e aprovação por profissionais habilitados.",
  },
  {
    id: "professional-access",
    title: "Vínculo e acesso profissional",
    summary:
      "Não há lista de profissionais, atribuição de casos ou permissão clínica configurada.",
    gate: "Definir vínculo funcional ativo e autorização profissional explícita.",
  },
  {
    id: "records",
    title: "Sessões e registros",
    summary:
      "Agenda, comparecimento, evolução, reavaliação e encerramento não estão disponíveis nem são persistidos.",
    gate: "Aprovar autoria, auditoria, retenção e segregação dos registros.",
  },
  {
    id: "referrals",
    title: "Encaminhamentos e documentos",
    summary:
      "Nenhum documento clínico é anexado ou compartilhado. Não há encaminhamento real neste protótipo.",
    gate: "Definir finalidade, destinatário e controles de privacidade antes da implementação.",
  },
] as const;

const psychologyForms = {
  F04: { label: "Psicologia presencial", setting: "Presencial" },
  F06: { label: "Psicologia Home Care", setting: "Domiciliar" },
} as const;

const officialFormFields = [
  "Data do cadastro",
  "Indicação",
  "Nome",
  "RG — restrito e não coletado",
  "CPF — restrito e não coletado",
  "Data de nascimento",
  "Cartão SUS — restrito e não coletado",
  "Endereço",
  "Bairro",
  "CEP",
  "Telefone",
  "Profissional designado — bloqueado",
] as const;

export function M13PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [activeSection, setActiveSection] = useState<(typeof sections)[number]>(
    sections[0],
  );
  const [selectedForm, setSelectedForm] = useState<"F04" | "F06">("F04");

  return (
    <section aria-labelledby="m13-title" className="space-y-6">
      <div
        className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        role="status"
      >
        <p className="text-sm font-bold uppercase tracking-wide">
          Demonstração clínica bloqueada
        </p>
        <p className="mt-2 text-sm leading-6">
          Sem cadastro, prontuário, dados identificáveis, API ou persistência.
          Selecionar uma área abaixo apenas explica os gates pendentes; isso não
          concede acesso nem habilita atendimento.
        </p>
      </div>

      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1
          className="mt-1 text-3xl font-semibold tracking-tight"
          id="m13-title"
        >
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Dados clínicos", "Nenhum"],
          ["Formulários", "F04 / F06 — bloqueados"],
          ["Profissionais", "Não configurados"],
          ["Homologação", "Pendente"],
        ].map(([label, value]) => (
          <div
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={label}
          >
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-2 font-semibold text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(16rem,1fr)]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Áreas demonstrativas</h2>
          <p className="mt-1 text-sm text-slate-600">
            Selecione uma área para ver o que falta aprovar.
          </p>

          <fieldset className="mt-4 flex flex-wrap gap-2">
            <legend className="sr-only">Áreas do módulo de Psicologia</legend>
            {sections.map((section) => (
              <button
                aria-pressed={activeSection.id === section.id}
                className={`rounded-lg border px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${activeSection.id === section.id ? "border-emerald-700 bg-emerald-50 text-emerald-950" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
                key={section.id}
                onClick={() => setActiveSection(section)}
                type="button"
              >
                {section.title}
              </button>
            ))}
          </fieldset>

          <section
            aria-live="polite"
            className="mt-5 rounded-xl bg-slate-50 p-4"
            aria-label="Detalhes da área selecionada"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">{activeSection.title}</h3>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-950">
                Bloqueado
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              {activeSection.summary}
            </p>
            <p className="mt-3 border-t border-slate-200 pt-3 text-sm">
              <span className="font-semibold">Gate pendente: </span>
              {activeSection.gate}
            </p>
          </section>

          {activeSection.id === "intake" && (
            <section
              aria-labelledby="m13-form-title"
              className="mt-5 rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold" id="m13-form-title">
                    Formulário oficial previsto
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Campos do {selectedForm} ·{" "}
                    {psychologyForms[selectedForm].label}
                  </p>
                  <p className="mt-2 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                    Modalidade: {psychologyForms[selectedForm].setting}
                  </p>
                </div>
                <label
                  className="text-sm font-medium"
                  htmlFor="m13-form-select"
                >
                  Serviço
                  <select
                    className="ml-2 min-h-10 rounded-lg border border-slate-300 bg-white px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    id="m13-form-select"
                    onChange={(event) =>
                      setSelectedForm(event.target.value as "F04" | "F06")
                    }
                    value={selectedForm}
                  >
                    {Object.entries(psychologyForms).map(([id, form]) => (
                      <option key={id} value={id}>
                        {id} — {form.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                {officialFormFields.map((field) => (
                  <li
                    className="rounded-lg bg-slate-50 px-3 py-2 text-slate-700"
                    key={field}
                  >
                    {field}
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
                Prévia de campos somente. Nenhum dado é solicitado ou salvo; RG,
                CPF e Cartão SUS não são coletados, e o profissional não pode
                ser selecionado nesta etapa.
              </p>
            </section>
          )}
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Condições de liberação</h2>
          <ol className="mt-4 space-y-3 text-sm text-slate-700">
            <li className="flex gap-3">
              <span aria-hidden="true" className="font-bold text-amber-700">
                1.
              </span>
              Homologação clínica por profissionais habilitados.
            </li>
            <li className="flex gap-3">
              <span aria-hidden="true" className="font-bold text-amber-700">
                2.
              </span>
              Revisão institucional de finalidade, privacidade e retenção.
            </li>
            <li className="flex gap-3">
              <span aria-hidden="true" className="font-bold text-amber-700">
                3.
              </span>
              Implementação e verificação de autorização, auditoria e
              segregação.
            </li>
          </ol>
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
            Os controles desta tela são informativos. Nenhum botão ou seleção
            altera permissões, cria atendimento ou salva informações.
          </p>
        </aside>
      </div>
    </section>
  );
}
