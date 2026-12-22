"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";
import { parseBeneficiaryOriginCandidateInput } from "../../../lib/origins/input";

const syntheticIds = {
  beneficiaries: {
    "BEN-DEMO-001": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "BEN-DEMO-002": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  },
  origins: Object.fromEntries(
    [
      "Amigos",
      "Familiares",
      "Beneficiários",
      "Procura espontânea",
      "Redes sociais",
      "Google",
      "WhatsApp",
      "Divulgação impressa",
      "Eventos",
      "Evento comunitário",
      "Escolas",
      "Unidades de saúde",
      "CRAS",
      "CREAS",
      "Instituições parceiras",
      "Outra origem",
      "Não informado",
    ].map((label, index) => [
      label,
      `10000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    ]),
  ) as Record<string, string>,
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
  const [visitOrigin, setVisitOrigin] = useState("Procura espontânea");
  const [requestOrigin, setRequestOrigin] = useState("Procura espontânea");
  const [receivedReferralOrigin, setReceivedReferralOrigin] =
    useState("Não informado");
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
          <Select
            className="text-sm"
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
          </Select>
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m04-category-search"
          >
            Pesquisar categoria fictícia
          </label>
          <TextInput
            autoComplete="off"
            className="text-sm"
            id="m04-category-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: procura espontânea"
            type="search"
            value={query}
          />
        </div>
        <Button
          variant="custom"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
          onClick={clearFilters}
          type="button"
        >
          Limpar filtros
        </Button>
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
          <Button
            variant="custom"
            className="rounded-lg border border-emerald-700 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            onClick={() => {
              if (!formOpen) setSimulatedEntry([]);
              setFormOpen((open) => !open);
            }}
            type="button"
          >
            {formOpen ? "Fechar simulação" : "Nova simulação"}
          </Button>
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
                `Origem da visita: ${visitOrigin}`,
                `Origem da solicitação: ${requestOrigin}`,
                `Origem do encaminhamento recebido: ${receivedReferralOrigin}`,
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
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="m04-beneficiary-select"
            >
              Cadastro central fictício
              <Select
                className="mt-1 font-normal"
                id="m04-beneficiary-select"
                name="beneficiary"
                onChange={(event) => setBeneficiaryId(event.target.value)}
                value={beneficiaryId}
              >
                <option>BEN-DEMO-001</option>
                <option>BEN-DEMO-002</option>
              </Select>
            </label>
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="m04-origin-select"
            >
              Origem inicial
              <Select
                className="mt-1 font-normal"
                id="m04-origin-select"
                onChange={(event) => setInitialOrigin(event.target.value)}
                value={initialOrigin}
              >
                {Object.keys(syntheticIds.origins).map((origin) => (
                  <option key={origin}>{origin}</option>
                ))}
              </Select>
            </label>
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="m04-visit-origin-select"
            >
              Origem da visita
              <Select
                className="mt-1 font-normal"
                id="m04-visit-origin-select"
                onChange={(event) => setVisitOrigin(event.target.value)}
                value={visitOrigin}
              >
                {Object.keys(syntheticIds.origins).map((origin) => (
                  <option key={origin}>{origin}</option>
                ))}
              </Select>
            </label>
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="m04-request-origin-select"
            >
              Origem da solicitação
              <Select
                className="mt-1 font-normal"
                id="m04-request-origin-select"
                onChange={(event) => setRequestOrigin(event.target.value)}
                value={requestOrigin}
              >
                {Object.keys(syntheticIds.origins).map((origin) => (
                  <option key={origin}>{origin}</option>
                ))}
              </Select>
            </label>
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="m04-received-referral-origin-select"
            >
              Origem do encaminhamento recebido
              <Select
                className="mt-1 font-normal"
                id="m04-received-referral-origin-select"
                onChange={(event) =>
                  setReceivedReferralOrigin(event.target.value)
                }
                value={receivedReferralOrigin}
              >
                {Object.keys(syntheticIds.origins).map((origin) => (
                  <option key={origin}>{origin}</option>
                ))}
              </Select>
            </label>
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="m04-referral-select"
            >
              Tipo de indicação
              <Select
                className="mt-1 font-normal"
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
                <option>Indicação de amigos</option>
                <option>Indicação de familiares</option>
                <option>Indicação de beneficiários</option>
                <option>Instituição parceira</option>
                <option>Profissional ou serviço público</option>
                <option>Outra indicação</option>
              </Select>
            </label>
            {referralType === "Instituição parceira" && (
              <>
                <label
                  className="text-sm font-medium text-slate-800"
                  htmlFor="m04-referral-institution"
                >
                  Instituição de origem (exemplo)
                  <Select
                    className="mt-1 font-normal"
                    id="m04-referral-institution"
                    onChange={(event) =>
                      setReferralInstitution(event.target.value)
                    }
                    value={referralInstitution}
                  >
                    <option value="">Não informada</option>
                    <option>INSTITUIÇÃO-DEMO-01</option>
                    <option>INSTITUIÇÃO-DEMO-02</option>
                  </Select>
                </label>
                <label
                  className="text-sm font-medium text-slate-800"
                  htmlFor="m04-referral-reference"
                >
                  Referência do encaminhamento (opcional)
                  <TextInput
                    autoComplete="off"
                    className="mt-1 font-normal"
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
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="m04-service-select"
            >
              Serviço procurado
              <Select
                className="mt-1 font-normal"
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
              </Select>
            </label>
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="m04-channel-select"
            >
              Canal de contato
              <Select
                className="mt-1 font-normal"
                id="m04-channel-select"
                onChange={(event) => setContactChannel(event.target.value)}
                value={contactChannel}
              >
                <option>Não informado</option>
                <option>Telefone (exemplo)</option>
                <option>Presencial (exemplo)</option>
                <option>Canal digital (exemplo)</option>
                <option>WhatsApp (exemplo)</option>
              </Select>
            </label>
            <p className="self-end text-xs leading-5 text-slate-600">
              Data e autoria seriam registradas pelo sistema real; esta
              simulação não envia nem armazena dados.
            </p>
            <Button
              variant="custom"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 md:col-span-2 md:justify-self-start"
              type="submit"
            >
              Registrar exemplo local
            </Button>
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
            <Button
              variant="custom"
              className="mt-3 rounded-lg border border-blue-300 px-3 py-2 text-sm font-medium text-blue-950 hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
              onClick={() => {
                setSimulatedEntry([]);
                setBeneficiaryId("BEN-DEMO-001");
                setInitialOrigin("Procura espontânea");
                setVisitOrigin("Procura espontânea");
                setRequestOrigin("Procura espontânea");
                setReceivedReferralOrigin("Não informado");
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
            </Button>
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
