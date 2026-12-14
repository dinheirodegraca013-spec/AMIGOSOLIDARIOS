import type { PrototypeModule } from "../types";

export const m09: PrototypeModule = {
  id: "M09",
  name: "Atendimentos e resultados",
  group: "Operação social",
  description:
    "Protótipo visual de registro administrativo, sem fluxo operacional.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Atendimentos demonstrativos",
    "Novo registro (simulação)",
    "Detalhes administrativos",
  ],
  metrics: [
    {
      label: "Registros fictícios",
      value: "0",
      note: "Nenhum dado real ou pessoal",
    },
    {
      label: "API e persistência",
      value: "Desativada",
      note: "Ações apenas demonstrativas",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Estados, resultados e alçadas aguardam decisão",
    },
  ],
  fields: [
    {
      id: "beneficiaryId",
      label: "Beneficiário (referência central)",
      kind: "text",
      placeholder: "Selecionar referência fictícia",
      proposed: true,
    },
    {
      id: "serviceId",
      label: "Serviço",
      kind: "select",
      options: ["Serviço fictício A", "Serviço fictício B"],
      proposed: true,
    },
    {
      id: "unitId",
      label: "Unidade",
      kind: "select",
      options: ["Unidade demonstrativa"],
      proposed: true,
    },
    {
      id: "modality",
      label: "Modalidade (candidata)",
      kind: "select",
      options: ["Opção demonstrativa"],
      proposed: true,
    },
    {
      id: "professionalId",
      label: "Profissional/responsável (quando aplicável)",
      kind: "text",
      placeholder: "Referência fictícia; regra pendente",
      proposed: true,
    },
    {
      id: "requestId",
      label: "Solicitação de origem (opcional)",
      kind: "text",
      placeholder: "Vínculo opcional",
      proposed: true,
    },
    {
      id: "visitId",
      label: "Visita de origem (opcional)",
      kind: "text",
      placeholder: "Vínculo opcional",
      proposed: true,
    },
    {
      id: "appointmentId",
      label: "Agendamento de origem (opcional)",
      kind: "text",
      placeholder: "Vínculo opcional; presença não cria atendimento",
      proposed: true,
    },
    {
      id: "startedAt",
      label: "Horário de início",
      kind: "text",
      placeholder: "Formato depende de decisão técnica",
      proposed: true,
    },
    {
      id: "endedAt",
      label: "Horário de encerramento",
      kind: "text",
      placeholder: "Formato depende de decisão técnica",
      proposed: true,
    },
    {
      id: "status",
      label: "Situação (vocabulário candidato)",
      kind: "select",
      options: ["A definir na homologação"],
      proposed: true,
    },
    {
      id: "outcome",
      label: "Resultado administrativo (candidato)",
      kind: "select",
      options: ["A definir na homologação"],
      proposed: true,
    },
    {
      id: "requiresReturn",
      label: "Retorno necessário (candidato)",
      kind: "select",
      options: ["Sim", "Não"],
      proposed: true,
    },
    {
      id: "pendingItems",
      label: "Pendências administrativas (candidatas)",
      kind: "textarea",
      placeholder: "Sem conteúdo clínico",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "service",
      label: "Serviço",
    },
    {
      id: "unit",
      label: "Unidade",
    },
    {
      id: "status",
      label: "Situação candidata",
    },
    {
      id: "outcome",
      label: "Resultado administrativo",
    },
    {
      id: "updatedAt",
      label: "Atualização demonstrativa",
    },
  ],
  records: [
    {
      id: "M09-demo-1",
      values: {
        service: "Serviço fictício A",
        unit: "Unidade demonstrativa",
        status: "Pendente de homologação",
        outcome: "Não definido",
        updatedAt: "—",
      },
    },
    {
      id: "M09-demo-2",
      values: {
        service: "Serviço fictício B",
        unit: "Unidade demonstrativa",
        status: "Pendente de homologação",
        outcome: "Não definido",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Referenciar beneficiário, serviço e unidade (candidato)",
    "Registrar dados operacionais mínimos (candidato)",
    "Separar situação de resultado administrativo (candidato)",
    "Registrar retorno e pendências conforme regra homologada",
  ],
  actions: [
    "Simular registro em memória",
    "Filtrar exemplos fictícios",
    "Ver critérios pendentes",
  ],
  notice:
    "Protótipo candidato com dados genéricos, sem PII, conteúdo clínico, API ou persistência. Situação, resultado, campos obrigatórios, modalidades, responsável, transições e alçadas aguardam homologação. Agendamento e presença não criam atendimento automaticamente.",
};
