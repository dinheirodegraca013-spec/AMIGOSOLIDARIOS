"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { parseBeneficiaryOriginCandidateInput } from "../../../lib/origins/input";

const syntheticIds = {
  beneficiaries: {
    "BEN-DEMO-001": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "BEN-DEMO-002": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  },
  origins: {
    "Procura espontânea": "10000000-0000-4000-8000-000000000001",
    "Divulgação institucional": "10000000-0000-4000-8000-000000000002",
    "Redes sociais do projeto": "10000000-0000-4000-8000-000000000003",
    "Evento comunitário": "10000000-0000-4000-8000-000000000004",
    "Não informado": "10000000-0000-4000-8000-000000000005",
    "Outra origem": "10000000-0000-4000-8000-000000000006",
  },
  services: {
    "Atendimento institucional": "20000000-0000-4000-8000-000000000001",
    Psicologia: "20000000-0000-4000-8000-000000000002",
    Fisioterapia: "20000000-0000-4000-8000-000000000003",
    "Currículos e empregabilidade (proposta)":
      "20000000-0000-4000-8000-000000000004",
    "Equipamentos (proposta)": "20000000-0000-4000-8000-000000000005",
    "Outro serviço": "20000000-0000-4000-8000-000000000006",
    "Ainda não definido": "20000000-0000-4000-8000-000000000007",
  },
} as const;

type CategoryDimension = "origin" | "referral" | "service" | "channel";

type DemoCategory = {
  id: string;
  dimension: CategoryDimension;
  dimensionLabel: string;
  category: string;
  sampleCount: number;
};

// Valores ilustrativos para a interface. Não representam indicadores da instituição.
const demoCategories: readonly DemoCategory[] = [
  {
    id: "origin-spontaneous",
    dimension: "origin",
    dimensionLabel: "Origem inicial",
    category: "Procura espontânea",
    sampleCount: 8,
  },
  {
    id: "origin-institutional",
    dimension: "origin",
    dimensionLabel: "Origem inicial",
    category: "Divulgação institucional",
    sampleCount: 5,
  },
  {
    id: "origin-event",
    dimension: "origin",
    dimensionLabel: "Origem inicial",
    category: "Evento comunitário",
    sampleCount: 3,
  },
  {
    id: "referral-none",
    dimension: "referral",
    dimensionLabel: "Tipo de indicação",
    category: "Sem indicação",
    sampleCount: 8,
  },
  {
    id: "referral-family",
    dimension: "referral",
    dimensionLabel: "Tipo de indicação",
    category: "Amigo ou familiar",
    sampleCount: 4,
  },
  {
    id: "referral-institution",
    dimension: "referral",
    dimensionLabel: "Tipo de indicação",
    category: "Instituição parceira",
    sampleCount: 3,
  },
  {
    id: "referral-professional",
    dimension: "referral",
    dimensionLabel: "Tipo de indicação",
    category: "Profissional ou serviço público",
    sampleCount: 1,
  },
  {
    id: "service-physio",
    dimension: "service",
    dimensionLabel: "Serviço procurado",
    category: "Fisioterapia (exemplo)",
    sampleCount: 6,
  },
  {
    id: "service-institutional",
    dimension: "service",
    dimensionLabel: "Serviço procurado",
    category: "Atendimento institucional (exemplo)",
    sampleCount: 5,
  },
  {
    id: "service-psychology",
    dimension: "service",
    dimensionLabel: "Serviço procurado",
    category: "Psicologia (exemplo)",
    sampleCount: 4,
  },
  {
    id: "channel-phone",
    dimension: "channel",
    dimensionLabel: "Canal de contato",
    category: "Telefone (exemplo)",
    sampleCount: 7,
  },
  {
    id: "channel-in-person",
    dimension: "channel",
    dimensionLabel: "Canal de contato",
    category: "Presencial (exemplo)",
    sampleCount: 6,
  },
  {
    id: "channel-digital",
    dimension: "channel",
    dimensionLabel: "Canal de contato",
    category: "Canal digital (exemplo)",
    sampleCount: 2,
  },
];

const dimensionOptions: ReadonlyArray<{
  value: CategoryDimension | "all";
  label: string;
}> = [
  { value: "all", label: "Todas as dimensões" },
  { value: "origin", label: "Origem inicial" },
  { value: "referral", label: "Tipo de indicação" },
  { value: "service", label: "Serviço procurado" },
  { value: "channel", label: "Canal de contato" },
];

export function M04PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [dimension, setDimension] = useState<CategoryDimension | "all">("all");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [beneficiaryId, setBeneficiaryId] = useState("BEN-DEMO-001");
  const [initialOrigin, setInitialOrigin] = useState("Procura espontânea");
  const [referralType, setReferralType] = useState("Sem indicação");
  const [referralInstitution, setReferralInstitution] = useState("");
  const [referralReference, setReferralReference] = useState("");
  const [referralReferenceError, setReferralReferenceError] = useState("");
  const [requestedService, setRequestedService] = useState(
    "Atendimento institucional",
  );
  const [contactChannel, setContactChannel] = useState("Não informado");
  const [simulatedEntry, setSimulatedEntry] = useState<string[]>([]);

  const visibleCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return demoCategories.filter((item) => {
      const matchesDimension =
        dimension === "all" || item.dimension === dimension;
      const matchesQuery =
        !normalizedQuery ||
        `${item.dimensionLabel} ${item.category}`
          .toLocaleLowerCase("pt-BR")
          .includes(normalizedQuery);
      return matchesDimension && matchesQuery;
    });
  }, [dimension, query]);

  function clearFilters() {
    setDimension("all");
    setQuery("");
  }

  return (
    <section aria-labelledby="m04-screen-title" className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 className="mt-1 text-2xl font-semibold" id="m04-screen-title">
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Origem inicial, tipo de indicação, serviço procurado e canal de
          contato são dimensões separadas. Uma não é deduzida da outra.
        </p>
      </header>

      <div
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-semibold">
          Demonstração com categorias agregadas fictícias
        </p>
        <p className="mt-1 leading-6">
          As contagens abaixo servem apenas para experimentar os filtros. Não
          representam pessoas, atendimentos ou resultados reais. Indicação não
          altera prioridade, concessão de benefício nem acesso a serviços; não
          há segmentação política.
        </p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m04-dimension-filter"
          >
            Filtrar dimensão
          </label>
          <select
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            id="m04-dimension-filter"
            onChange={(event) =>
              setDimension(event.target.value as CategoryDimension | "all")
            }
            value={dimension}
          >
            {dimensionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m04-category-search"
          >
            Pesquisar categoria fictícia
          </label>
          <input
            autoComplete="off"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            id="m04-category-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: procura espontânea"
            type="search"
            value={query}
          />
        </div>
        <button
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
          onClick={clearFilters}
          type="button"
        >
          Limpar filtros
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900">
              Registrar origem e indicação
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Simulação local ligada a um cadastro fictício existente.
            </p>
          </div>
          <button
            className="rounded-lg border border-emerald-700 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            onClick={() => {
              if (!formOpen) setSimulatedEntry([]);
              setFormOpen((open) => !open);
            }}
            type="button"
          >
            {formOpen ? "Fechar simulação" : "Nova simulação"}
          </button>
        </div>

        {formOpen && (
          <form
            className="mt-4 grid gap-4 border-t border-slate-200 pt-4 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const normalizedReference = referralReference
                .trim()
                .toUpperCase();
              if (
                referralType === "Instituição parceira" &&
                normalizedReference &&
                !/^REF-DEMO-[A-Z0-9]{2,8}$/.test(normalizedReference)
              ) {
                setReferralReferenceError(
                  "Use somente um código sintético no formato REF-DEMO-001.",
                );
                return;
              }
              setReferralReferenceError("");
              const contract = parseBeneficiaryOriginCandidateInput({
                beneficiaryId:
                  syntheticIds.beneficiaries[
                    beneficiaryId as keyof typeof syntheticIds.beneficiaries
                  ],
                originId:
                  syntheticIds.origins[
                    initialOrigin as keyof typeof syntheticIds.origins
                  ],
                serviceId:
                  syntheticIds.services[
                    requestedService as keyof typeof syntheticIds.services
                  ],
              });
              if (!contract) return;
              const lines = [
                `Cadastro central: ${beneficiaryId}`,
                `Origem inicial: ${initialOrigin}`,
                `Indicação: ${referralType}`,
                ...(referralType === "Instituição parceira"
                  ? [
                      `Instituição de origem: ${referralInstitution || "Não informada"}`,
                      ...(normalizedReference
                        ? [`Referência: ${normalizedReference}`]
                        : []),
                    ]
                  : []),
                `Serviço procurado: ${requestedService}`,
                `Canal de contato: ${contactChannel}`,
                "Contrato M04 validado estruturalmente com identificadores sintéticos.",
              ];
              setSimulatedEntry(lines);
              setFormOpen(false);
            }}
          >
            <label className="text-sm font-medium text-slate-800">
              Cadastro central fictício
              <select
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m04-beneficiary-select"
                name="beneficiary"
                onChange={(event) => setBeneficiaryId(event.target.value)}
                value={beneficiaryId}
              >
                <option>BEN-DEMO-001</option>
                <option>BEN-DEMO-002</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-800">
              Origem inicial
              <select
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m04-origin-select"
                onChange={(event) => setInitialOrigin(event.target.value)}
                value={initialOrigin}
              >
                <option>Procura espontânea</option>
                <option>Divulgação institucional</option>
                <option>Redes sociais do projeto</option>
                <option>Evento comunitário</option>
                <option>Não informado</option>
                <option>Outra origem</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-800">
              Tipo de indicação
              <select
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m04-referral-select"
                onChange={(event) => {
                  setReferralType(event.target.value);
                  if (event.target.value !== "Instituição parceira") {
                    setReferralInstitution("");
                    setReferralReference("");
                    setReferralReferenceError("");
                  }
                }}
                value={referralType}
              >
                <option>Sem indicação</option>
                <option>Amigo ou familiar</option>
                <option>Instituição parceira</option>
                <option>Profissional ou serviço público</option>
                <option>Outra indicação</option>
              </select>
            </label>
            {referralType === "Instituição parceira" && (
              <>
                <label className="text-sm font-medium text-slate-800">
                  Instituição de origem (exemplo)
                  <select
                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                    id="m04-referral-institution"
                    onChange={(event) =>
                      setReferralInstitution(event.target.value)
                    }
                    value={referralInstitution}
                  >
                    <option value="">Não informada</option>
                    <option>INSTITUIÇÃO-DEMO-01</option>
                    <option>INSTITUIÇÃO-DEMO-02</option>
                  </select>
                </label>
                <label className="text-sm font-medium text-slate-800">
                  Referência do encaminhamento (opcional)
                  <input
                    autoComplete="off"
                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                    id="m04-referral-reference"
                    maxLength={40}
                    aria-invalid={referralReferenceError ? true : undefined}
                    aria-describedby={
                      referralReferenceError
                        ? "m04-referral-reference-error"
                        : "m04-referral-reference-help"
                    }
                    onChange={(event) => {
                      setReferralReference(event.target.value);
                      setReferralReferenceError("");
                    }}
                    placeholder="Ex.: REF-DEMO-001"
                    value={referralReference}
                  />
                  <span
                    className="mt-1 block text-xs font-normal text-slate-500"
                    id="m04-referral-reference-help"
                  >
                    Use apenas um código fictício; não insira dados pessoais.
                  </span>
                  {referralReferenceError && (
                    <span
                      className="mt-1 block text-sm font-normal text-red-700"
                      id="m04-referral-reference-error"
                      role="alert"
                    >
                      {referralReferenceError}
                    </span>
                  )}
                </label>
              </>
            )}
            <label className="text-sm font-medium text-slate-800">
              Serviço procurado
              <select
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m04-service-select"
                onChange={(event) => setRequestedService(event.target.value)}
                value={requestedService}
              >
                <option>Atendimento institucional</option>
                <option>Psicologia</option>
                <option>Fisioterapia</option>
                <option>Currículos e empregabilidade (proposta)</option>
                <option>Equipamentos (proposta)</option>
                <option>Outro serviço</option>
                <option>Ainda não definido</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-800">
              Canal de contato
              <select
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m04-channel-select"
                onChange={(event) => setContactChannel(event.target.value)}
                value={contactChannel}
              >
                <option>Não informado</option>
                <option>Telefone (exemplo)</option>
                <option>Presencial (exemplo)</option>
                <option>Canal digital (exemplo)</option>
              </select>
            </label>
            <p className="self-end text-xs leading-5 text-slate-600">
              Data e autoria seriam registradas pelo sistema real; esta
              simulação não envia nem armazena dados.
            </p>
            <button
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 md:col-span-2 md:justify-self-start"
              type="submit"
            >
              Registrar exemplo local
            </button>
          </form>
        )}

        <p
          id="m04-simulated-entry-live"
          aria-atomic="true"
          aria-live="polite"
          className="sr-only"
          role="status"
        >
          {simulatedEntry.length > 0
            ? "Exemplo criado somente nesta tela."
            : ""}
        </p>
        {simulatedEntry.length > 0 && (
          <div
            id="m04-simulated-entry"
            className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
          >
            <p className="font-semibold">Exemplo criado somente nesta tela</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {simulatedEntry.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <button
              className="mt-3 rounded-lg border border-blue-300 px-3 py-2 text-sm font-medium text-blue-950 hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
              onClick={() => {
                setSimulatedEntry([]);
                setBeneficiaryId("BEN-DEMO-001");
                setInitialOrigin("Procura espontânea");
                setReferralType("Sem indicação");
                setReferralInstitution("");
                setReferralReference("");
                setReferralReferenceError("");
                setRequestedService("Atendimento institucional");
                setContactChannel("Não informado");
                setFormOpen(false);
              }}
              type="button"
            >
              Limpar exemplo e reiniciar
            </button>
          </div>
        )}
      </div>

      <p aria-live="polite" className="text-sm text-slate-600">
        {visibleCategories.length} categorias demonstrativas visíveis.
      </p>

      {visibleCategories.length > 0 ? (
        <ul
          aria-label="Categorias agregadas fictícias de origem, indicação, serviço e canal"
          className="grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3"
        >
          {visibleCategories.map((item) => (
            <li
              className="rounded-xl border border-slate-200 bg-white p-4"
              key={item.id}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {item.dimensionLabel}
              </p>
              <p className="mt-2 font-medium text-slate-900">{item.category}</p>
              <p className="mt-3 text-sm text-slate-600">
                Contagem demonstrativa: <strong>{item.sampleCount}</strong>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          Nenhuma categoria fictícia corresponde aos filtros.
        </p>
      )}

      <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600">
        Nenhum dado individual é exibido. A tela filtra somente exemplos locais
        e não consulta nem grava informações.
      </p>
    </section>
  );
}
