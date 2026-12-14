import type { PrototypeModule } from "../types";

export const m25: PrototypeModule = {
  id: "M25",
  name: "Recursos humanos",
  group: "Programas e recursos",
  description:
    "Protótipo visual para revisar a separação entre ficha funcional, conta de acesso e jornada.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Vínculos funcionais (proposta)",
    "Jornada (proposta)",
    "Fluxo demonstrativo",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Somente exemplos sintéticos",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API, persistência ou permissões operacionais",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "D00-21 e regras funcionais ainda não aprovadas",
    },
  ],
  fields: [
    {
      id: "recordType",
      label: "Tipo de registro (proposta)",
      kind: "select",
      options: ["Ficha funcional", "Escala ou jornada", "Ausência"],
      proposed: true,
    },
    {
      id: "unitReference",
      label: "Unidade de referência (proposta)",
      kind: "text",
      placeholder: "Definir na homologação",
      proposed: true,
    },
    {
      id: "functionalStatus",
      label: "Situação funcional (proposta)",
      kind: "select",
      options: ["A definir"],
      proposed: true,
    },
    {
      id: "period",
      label: "Período ou evento (proposta)",
      kind: "text",
      placeholder: "Regras e campos dependem de aprovação",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "title",
      label: "Registro demonstrativo",
    },
    {
      id: "scope",
      label: "Categoria",
    },
    {
      id: "status",
      label: "Situação",
    },
    {
      id: "updatedAt",
      label: "Atualização",
    },
  ],
  records: [
    {
      id: "M25-demo-1",
      values: {
        title: "Ficha funcional — exemplo sintético",
        scope: "Vínculo funcional",
        status: "Somente demonstração",
        updatedAt: "—",
      },
    },
    {
      id: "M25-demo-2",
      values: {
        title: "Registro de jornada — exemplo sintético",
        scope: "Jornada",
        status: "Regras não homologadas",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Conta, papel e sessão pertencem ao M01; este módulo não os altera.",
    "A ficha funcional é separada dos dados de autenticação.",
    "Escalas, jornada e ausências são categorias propostas; eventos e regras ainda precisam de homologação.",
    "A interface não coleta motivo clínico, diagnóstico, atestado, salário ou documentos confidenciais.",
    "Desligamento não presume revogação: depende do fluxo autorizado de M01.",
  ],
  actions: ["Visualizar proposta", "Simular registro sintético"],
  notice:
    "Protótipo sem API ou armazenamento. D00-21 está pendente; campos, perfis, vínculo, jornada, retenção e fluxos permanecem candidatos. Nenhuma ação salva dados ou concede acesso.",
};
