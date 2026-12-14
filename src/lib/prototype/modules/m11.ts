import type { PrototypeModule } from "../types";

export const m11: PrototypeModule = {
  id: "M11",
  name: "Agenda integrada",
  group: "Operação social",
  description:
    "Protótipo visual para revisar a organização da agenda; não cria nem reserva compromissos.",
  maturity: "proposed",
  screens: ["Visão diária", "Visão semanal", "Visão mensal", "Filtros"],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Amostra exclusivamente fictícia",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Nenhum envio ou persistência",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Regras e acessos ainda não aprovados",
    },
  ],
  fields: [
    {
      id: "service",
      label: "Serviço",
      kind: "select",
      options: ["Serviço demonstrativo A", "Serviço demonstrativo B"],
      proposed: true,
    },
    {
      id: "modality",
      label: "Modalidade",
      kind: "select",
      options: ["Presencial (candidato)", "Externa (candidata)"],
      proposed: true,
    },
    {
      id: "unit",
      label: "Unidade",
      kind: "select",
      options: ["Unidade fictícia A", "Unidade fictícia B"],
      proposed: true,
    },
    {
      id: "professional",
      label: "Profissional",
      kind: "select",
      options: ["Profissional fictício A", "Profissional fictício B"],
      proposed: true,
    },
    {
      id: "date",
      label: "Data do compromisso",
      kind: "date",
      proposed: true,
    },
    {
      id: "timeSlot",
      label: "Horário ou faixa",
      kind: "text",
      placeholder: "A definir após homologar grade e fuso",
      proposed: true,
    },
    {
      id: "resource",
      label: "Recurso, se aplicável",
      kind: "text",
      placeholder: "A definir conforme recursos aprovados",
      proposed: true,
    },
    {
      id: "status",
      label: "Situação demonstrativa",
      kind: "select",
      options: ["Exemplo sem estado operacional"],
      proposed: true,
    },
  ],
  columns: [
    { id: "service", label: "Serviço" },
    { id: "unit", label: "Unidade" },
    { id: "professional", label: "Profissional" },
    { id: "slot", label: "Horário (exemplo fictício)" },
    { id: "status", label: "Situação" },
  ],
  records: [
    {
      id: "M11-demo-a",
      values: {
        service: "Serviço demonstrativo A",
        unit: "Unidade fictícia A",
        professional: "Profissional fictício A",
        slot: "Faixa fictícia 01",
        status: "Somente demonstração",
      },
    },
    {
      id: "M11-demo-b",
      values: {
        service: "Serviço demonstrativo B",
        unit: "Unidade fictícia B",
        professional: "Profissional fictício B",
        slot: "Faixa fictícia 02",
        status: "Somente demonstração",
      },
    },
  ],
  flow: [
    "Escolher serviço, unidade e modalidade (campos candidatos)",
    "Visualizar profissional, data e faixa disponíveis (regras pendentes)",
    "Confirmar reserva somente após homologação institucional",
  ],
  actions: [
    "Visualizar visão diária",
    "Visualizar visão semanal",
    "Visualizar visão mensal",
    "Filtrar exemplos",
  ],
  notice:
    "Protótipo não funcional: dados, unidades, profissionais e faixas são fictícios; os campos estão propostos para revisão. Não envia, reserva nem armazena dados. Fuso, grade, duração, capacidade, conflitos, cancelamentos, reagendamentos, recursos e permissões dependem de homologação.",
};
