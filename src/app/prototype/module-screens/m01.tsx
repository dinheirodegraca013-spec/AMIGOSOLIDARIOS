"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../../../components/ui/button";
import { TextInput } from "../../../components/ui/fields";
import type { PrototypeModule } from "../../../lib/prototype/types";

type M01Tab = "organization" | "accounts" | "roles" | "security";
type DemoRow = {
  id: string;
  title: string;
  scope: string;
  status: string;
  detail: string;
};

const tabs: { id: M01Tab; label: string }[] = [
  { id: "organization", label: "Instituição e unidades" },
  { id: "accounts", label: "Contas e vínculos" },
  { id: "roles", label: "Perfis e capacidades" },
  { id: "security", label: "MFA e auditoria" },
];

const demoRows: Record<M01Tab, DemoRow[]> = {
  organization: [
    {
      id: "org-demo",
      title: "Instituição demonstrativa",
      scope: "SIGS local",
      status: "Exemplo — não cadastrado",
      detail:
        "Uma instituição pode organizar várias unidades; este item é fictício e não representa um cadastro real.",
    },
    {
      id: "unit-a",
      title: "Unidade fictícia A",
      scope: "Instituição demonstrativa",
      status: "Ativa — exemplo",
      detail:
        "Código opcional: DEMO-A. A inativação preserva o histórico e encerra vínculos conforme a proposta local/DEV.",
    },
    {
      id: "unit-b",
      title: "Unidade fictícia B",
      scope: "Instituição demonstrativa",
      status: "Inativa — exemplo",
      detail:
        "A reativação exige novo vínculo explícito; o histórico da unidade não é apagado.",
    },
  ],
  accounts: [
    {
      id: "account-a",
      title: "Conta interna demonstrativa A",
      scope: "Unidade fictícia A · Recepção demonstrativa",
      status: "Vínculo ativo — exemplo",
      detail:
        "Vínculo tem início, fim e autoria. Esta tela não cria conta nem concede acesso.",
    },
    {
      id: "account-b",
      title: "Conta interna demonstrativa B",
      scope: "Sem unidade ou setor",
      status: "Aguardando vínculo explícito",
      detail:
        "Sem vínculo e capacidade verificados, o comportamento esperado é negar o acesso por padrão.",
    },
  ],
  roles: [
    {
      id: "role-superadmin",
      title: "SUPER_ADMIN",
      scope: "Perfil institucional demonstrativo",
      status: "Matriz pendente de homologação",
      detail:
        "Perfil listado para revisão. Não atribui capacidades nem libera acesso nesta demonstração.",
    },
    {
      id: "role-director",
      title: "DIRETOR / VEREADOR",
      scope: "Perfil institucional demonstrativo",
      status: "Sem herança automática",
      detail:
        "Cada capacidade deverá ser aprovada explicitamente por recurso, ação e escopo. Nenhum acesso político a dados assistenciais é criado aqui.",
    },
    {
      id: "role-manager",
      title: "GERENTE",
      scope: "Perfil institucional demonstrativo",
      status: "Matriz pendente de homologação",
      detail:
        "O nome do perfil não concede acesso por si só; vínculo e capacidade precisam ser autorizados.",
    },
    {
      id: "role-clinical",
      title: "MÉDICO / ENFERMAGEM",
      scope: "Perfis profissionais demonstrativos",
      status: "Autorização clínica não configurada",
      detail:
        "Acesso clínico exige autorização profissional própria, vínculo ativo e escopo adequado; esta tela não concede acesso clínico.",
    },
  ],
  security: [
    {
      id: "mfa-demo",
      title: "Verificação MFA demonstrativa",
      scope: "Sessão fictícia",
      status: "Política pendente",
      detail:
        "MFA, recuperação e expiração de sessão precisam de política aprovada e validação técnica antes do uso institucional.",
    },
    {
      id: "deny-demo",
      title: "Sessão sem autorização confirmada",
      scope: "Acesso demonstrativo",
      status: "Negado por padrão",
      detail:
        "O sistema deve negar quando conta, MFA, vínculo ou capacidade não puderem ser confirmados.",
    },
    {
      id: "audit-demo",
      title: "Evento de auditoria demonstrativo",
      scope: "Sem identidade ou dado pessoal",
      status: "Exemplo não persistido",
      detail:
        "Auditoria institucional deverá registrar autoria, horário e evento mínimo, sem expor credenciais ou dados assistenciais em logs.",
    },
  ],
};

const metrics = [
  { label: "Unidades na prévia", value: "2", note: "Exemplos fictícios" },
  { label: "Vínculos demonstrativos", value: "2", note: "Sem contas reais" },
  { label: "Perfis apresentados", value: "5", note: "Sem permissões herdadas" },
  {
    label: "Acessos concedidos",
    value: "0",
    note: "Acesso real permanece fechado",
  },
];

export function M01PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [activeTab, setActiveTab] = useState<M01Tab>("organization");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [unitAStatus, setUnitAStatus] = useState("Ativa — exemplo");
  const [unitALinkStatus, setUnitALinkStatus] = useState(
    "Vínculo ativo — exemplo",
  );
  const [lifecycleNotice, setLifecycleNotice] = useState("");
  const [unitDrafts, setUnitDrafts] = useState<DemoRow[]>([]);
  const [unitFormOpen, setUnitFormOpen] = useState(false);
  const [unitName, setUnitName] = useState("");
  const [unitCode, setUnitCode] = useState("");
  const [unitFormError, setUnitFormError] = useState("");
  const unitNameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (unitFormOpen) unitNameRef.current?.focus();
  }, [unitFormOpen]);

  const visibleRows = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    const rows = [
      ...demoRows[activeTab],
      ...(activeTab === "organization" ? unitDrafts : []),
    ].map((row) => {
      if (row.id === "unit-a") {
        return {
          ...row,
          status: unitAStatus,
          detail: unitAStatus.startsWith("Ativa")
            ? "Código opcional: DEMO-A. A inativação de exemplo encerra o vínculo ativo e preserva o histórico; a reativação não restaura o vínculo."
            : "Unidade reativável no exemplo. Histórico preservado; o vínculo encerrado não é restaurado automaticamente.",
        };
      }
      if (row.id === "account-a") {
        return {
          ...row,
          status: unitALinkStatus,
          detail:
            unitALinkStatus === "Vínculo ativo — exemplo"
              ? row.detail
              : "O vínculo anterior permanece encerrado. Reativar a unidade não restaura vínculo nem concede permissões automaticamente.",
        };
      }
      return row;
    });
    if (!normalizedQuery) return rows;
    return rows.filter((row) =>
      `${row.title} ${row.scope} ${row.status} ${row.detail}`
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery),
    );
  }, [activeTab, query, unitAStatus, unitALinkStatus, unitDrafts]);
  const expandedRow = visibleRows.find((row) => row.id === expandedId);

  function selectTab(tab: M01Tab) {
    setActiveTab(tab);
    setExpandedId(null);
    setQuery("");
    setLifecycleNotice("");
  }

  function simulateUnitLifecycle() {
    if (unitAStatus.startsWith("Ativa")) {
      setUnitAStatus("Inativa — simulação local");
      setUnitALinkStatus("Encerrado — simulação local");
      setLifecycleNotice(
        "Simulação local: a unidade foi inativada, o vínculo ativo foi encerrado e seu histórico foi preservado.",
      );
      return;
    }

    setUnitAStatus("Ativa — simulação local");
    setLifecycleNotice(
      "Simulação local: a unidade foi reativada. O vínculo anterior continua encerrado; um vínculo novo precisa ser criado separadamente.",
    );
  }

  function simulateNewLink() {
    if (!unitAStatus.startsWith("Ativa")) return;
    setUnitALinkStatus("Novo vínculo — simulação local");
    setLifecycleNotice(
      "Simulação local: vínculo novo criado no exemplo. Isso não cria conta nem concede permissões.",
    );
  }

  function addUnitDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = unitName.trim();
    const code = unitCode.trim().toLocaleUpperCase("pt-BR");
    if (!name || !/^DEMO-[A-Z0-9-]{2,12}$/.test(code)) {
      setUnitFormError("Informe um nome e um código no formato DEMO-NORTE-01.");
      return;
    }
    if (
      demoRows.organization.some((row) => row.scope === code) ||
      unitDrafts.some((row) => row.scope === code)
    ) {
      setUnitFormError("Esse código sintético já existe nesta demonstração.");
      return;
    }
    const draft: DemoRow = {
      id: `unit-draft-${code.toLowerCase()}`,
      title: name,
      scope: code,
      status: "Rascunho local — não cadastrado",
      detail:
        "Rascunho sintético temporário. Nada foi cadastrado ou persistido institucionalmente.",
    };
    setUnitDrafts((current) => [...current, draft]);
    setUnitName("");
    setUnitCode("");
    setUnitFormError("");
    setUnitFormOpen(false);
    setLifecycleNotice(
      `Rascunho de unidade ${code} criado nesta tela. Nada foi cadastrado ou persistido institucionalmente.`,
    );
  }

  return (
    <section aria-labelledby="m01-title" className="space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <p className="font-semibold">
          Demonstração M01 — sem operação institucional
        </p>
        <p className="mt-1">
          Dados totalmente fictícios. Não há API, banco, gravação local, criação
          de contas ou concessão de papéis.
        </p>
      </div>

      <header>
        <p className="text-sm font-semibold text-emerald-800">
          Fundação e cadastros · {module.id}
        </p>
        <h1
          className="mt-1 text-3xl font-semibold tracking-tight"
          id="m01-title"
        >
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
      </header>

      <section
        aria-label="Indicadores demonstrativos"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map((metric) => (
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
      </section>

      <div className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-4">
          <nav aria-label="Seções M01" className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <Button
                variant="custom"
                aria-pressed={activeTab === tab.id}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${activeTab === tab.id ? "bg-emerald-800 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}
                key={tab.id}
                onClick={() => selectTab(tab.id)}
                type="button"
              >
                {tab.label}
              </Button>
            ))}
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-semibold">
                {tabs.find((tab) => tab.id === activeTab)?.label}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Registros sintéticos; revisão somente de leitura.
              </p>
            </div>
            <label
              className="w-full text-sm font-medium sm:max-w-xs"
              htmlFor="m01-search"
            >
              Filtrar exemplos
              <TextInput
                className="mt-1 font-normal"
                id="m01-search"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setLifecycleNotice("");
                }}
                placeholder="Unidade, perfil ou situação"
                type="search"
                value={query}
              />
            </label>
            {activeTab === "organization" && (
              <Button
                variant="custom"
                type="button"
                aria-expanded={unitFormOpen}
                aria-controls={unitFormOpen ? "m01-unit-form" : undefined}
                onClick={() => {
                  setUnitFormOpen((open) => !open);
                  setUnitFormError("");
                }}
                className="rounded-lg border border-emerald-800 px-3 py-2 text-sm font-semibold text-emerald-800"
              >
                {unitFormOpen
                  ? "Cancelar rascunho"
                  : "Nova unidade demonstrativa"}
              </Button>
            )}
          </div>
        </div>

        {activeTab === "organization" && unitFormOpen && (
          <form
            id="m01-unit-form"
            onSubmit={addUnitDraft}
            className="space-y-3 border-b border-slate-200 bg-emerald-50/40 p-4"
            aria-labelledby="m01-unit-form-title"
          >
            <h3 id="m01-unit-form-title" className="font-semibold">
              Rascunho de unidade
            </h3>
            <p className="text-sm text-slate-600">
              Estado temporário nesta tela; nenhum cadastro institucional será
              criado ou persistido.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium" htmlFor="m01-unit-name">
                Nome da unidade
                <TextInput
                  ref={unitNameRef}
                  id="m01-unit-name"
                  required
                  maxLength={80}
                  value={unitName}
                  onChange={(event) => {
                    setUnitName(event.target.value);
                    setUnitFormError("");
                  }}
                  aria-invalid={unitFormError ? true : undefined}
                  aria-describedby={
                    unitFormError ? "m01-unit-form-error" : undefined
                  }
                  fieldSize="small"
                  className="mt-1"
                />
              </label>
              <label className="text-sm font-medium" htmlFor="m01-unit-code">
                Código sintético
                <TextInput
                  id="m01-unit-code"
                  required
                  pattern="DEMO-[A-Z0-9-]{2,12}"
                  placeholder="DEMO-NORTE-01"
                  value={unitCode}
                  onChange={(event) => {
                    setUnitCode(event.target.value);
                    setUnitFormError("");
                  }}
                  aria-invalid={unitFormError ? true : undefined}
                  aria-describedby={
                    unitFormError ? "m01-unit-form-error" : undefined
                  }
                  fieldSize="small"
                  className="mt-1"
                />
              </label>
            </div>
            {unitFormError && (
              <p
                id="m01-unit-form-error"
                role="alert"
                className="text-sm text-red-700"
              >
                {unitFormError}
              </p>
            )}
            <Button
              variant="custom"
              type="submit"
              className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white"
            >
              Criar rascunho local
            </Button>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold" scope="col">
                  Registro
                </th>
                <th className="px-5 py-3 font-semibold" scope="col">
                  Escopo
                </th>
                <th className="px-5 py-3 font-semibold" scope="col">
                  Situação
                </th>
                <th
                  aria-label="Detalhes"
                  className="px-5 py-3 font-semibold"
                  scope="col"
                />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.map((row) => (
                <tr className="align-top" key={row.id}>
                  <th
                    className="px-5 py-4 font-medium text-slate-900"
                    scope="row"
                  >
                    {row.title}
                  </th>
                  <td className="px-5 py-4 text-slate-600">{row.scope}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                      {row.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      variant="custom"
                      aria-expanded={expandedId === row.id}
                      aria-controls={
                        expandedId === row.id
                          ? `m01-detail-${row.id}`
                          : undefined
                      }
                      className="rounded-md px-2 py-1 font-medium text-emerald-800 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                      onClick={() => {
                        setExpandedId(expandedId === row.id ? null : row.id);
                        setLifecycleNotice("");
                      }}
                      type="button"
                    >
                      {expandedId === row.id ? "Ocultar" : "Detalhes"}
                    </Button>
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td
                    className="px-5 py-8 text-center text-slate-500"
                    colSpan={4}
                  >
                    Nenhum exemplo corresponde ao filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {expandedId && expandedRow && (
          <div
            className="border-t border-slate-100 bg-slate-50 px-5 py-4"
            id={`m01-detail-${expandedId}`}
          >
            <p className="text-sm text-slate-700">{expandedRow.detail}</p>
            {activeTab === "organization" && expandedId === "unit-a" && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="custom"
                  className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-medium text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  onClick={simulateUnitLifecycle}
                  type="button"
                >
                  {unitAStatus.startsWith("Ativa")
                    ? "Simular inativação"
                    : "Simular reativação"}
                </Button>
                {unitAStatus.startsWith("Ativa") &&
                  unitALinkStatus.startsWith("Encerrado") && (
                    <Button
                      variant="custom"
                      className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-medium text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                      onClick={simulateNewLink}
                      type="button"
                    >
                      Simular novo vínculo
                    </Button>
                  )}
              </div>
            )}
            {lifecycleNotice && (
              <p
                aria-live="polite"
                className="mt-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-950"
              >
                {lifecycleNotice}
              </p>
            )}
          </div>
        )}

        <p
          aria-live="polite"
          className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500"
        >
          {visibleRows.length} exemplos visíveis · nenhum registro institucional
          foi consultado.
        </p>
      </div>

      <aside className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
        <h2 className="font-semibold">Gate de segurança e homologação</h2>
        <p className="mt-1">
          Capacidades continuam bloqueadas. A matriz precisa de aprovação
          institucional; os perfis não herdam permissões automaticamente, e
          dados clínicos exigem autorização profissional própria.
        </p>
      </aside>
    </section>
  );
}
