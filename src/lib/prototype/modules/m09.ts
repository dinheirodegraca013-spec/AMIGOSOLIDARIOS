import type { PrototypeModule } from "../types";

export const m09: PrototypeModule = {
  id: "M09",
  name: "Atendimentos e resultados",
  group: "Operação social",
  description:
    "Demonstração do ciclo administrativo de atendimento: registrar, informar o resultado, acompanhar pendências e concluir. Não inicia atendimento real.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Fila demonstrativa",
    "Registrar atendimento (simulação)",
    "Resultados e encaminhamentos",
    "Retornos e pendências",
    "Histórico administrativo",
  ],
  metrics: [
    {
      label: "Atendimentos registrados",
      value: "Demonstração",
      note: "Não representa contagem institucional",
    },
    {
      label: "Encaminhamentos reais",
      value: "Desativados",
      note: "Nenhuma unidade ou serviço será acionado",
    },
    {
      label: "Regras de atendimento",
      value: "Pendentes",
      note: "Estados, resultados, prazos e alçadas aguardam homologação",
    },
  ],
  fields: [
    {
      id: "beneficiaryId",
      label: "Beneficiário (referência central)",
      kind: "text",
      placeholder: "Exemplo: beneficiário demonstrativo M03-001",
      proposed: true,
    },
    {
      id: "serviceId",
      label: "Serviço",
      kind: "select",
      options: [
        "Serviço social — exemplo",
        "Atendimento administrativo — exemplo",
        "Outro serviço demonstrativo",
      ],
      proposed: true,
    },
    {
      id: "unitId",
      label: "Unidade",
      kind: "select",
      options: ["Unidade demonstrativa — sem vínculo real"],
      proposed: true,
    },
    {
      id: "modality",
      label: "Modalidade (candidata)",
      kind: "select",
      options: ["Presencial (candidato)", "Remoto (candidato)"],
      proposed: true,
    },
    {
      id: "professionalId",
      label: "Profissional/responsável (quando aplicável)",
      kind: "text",
      placeholder: "Vínculo profissional ilustrativo; validação pendente",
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
      placeholder:
        "Horário ilustrativo; em produção, autoria e horário serão automáticos",
      proposed: true,
    },
    {
      id: "endedAt",
      label: "Horário de encerramento",
      kind: "text",
      placeholder:
        "Horário ilustrativo; em produção, autoria e horário serão automáticos",
      proposed: true,
    },
    {
      id: "status",
      label: "Situação (vocabulário candidato)",
      kind: "select",
      options: [
        "Em atendimento (candidato)",
        "Aguardando encaminhamento (candidato)",
        "Concluído (candidato)",
        "Cancelado (candidato)",
      ],
      proposed: true,
    },
    {
      id: "outcome",
      label: "Resultado administrativo (candidato)",
      kind: "select",
      options: [
        "Orientação administrativa (candidato)",
        "Encaminhamento registrado (candidato)",
        "Acompanhamento necessário (candidato)",
        "Sem providência adicional (candidato)",
      ],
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
      label: "Resumo administrativo mínimo (candidato)",
      kind: "textarea",
      placeholder:
        "Somente informação administrativa necessária; sem conteúdo clínico ou sensível",
      proposed: true,
    },
    {
      id: "nextAction",
      label: "Próxima ação administrativa (candidata)",
      kind: "text",
      placeholder: "Exemplo fictício; não dispara tarefa ou encaminhamento",
      proposed: true,
    },
    {
      id: "returnDate",
      label: "Data prevista para retorno (candidata)",
      kind: "date",
      placeholder: "Prazo e política de retorno pendentes",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "service",
      label: "Serviço demonstrativo",
    },
    {
      id: "unit",
      label: "Unidade",
    },
    {
      id: "status",
      label: "Etapa candidata",
    },
    {
      id: "outcome",
      label: "Resultado administrativo",
    },
    {
      id: "updatedAt",
      label: "Registro demonstrativo",
    },
  ],
  records: [
    {
      id: "M09-demo-1",
      values: {
        service: "Serviço social — exemplo",
        unit: "Unidade demonstrativa",
        status: "Concluído (candidato)",
        outcome: "Orientação administrativa (exemplo)",
        updatedAt: "Sem data real",
      },
    },
    {
      id: "M09-demo-2",
      values: {
        service: "Atendimento administrativo — exemplo",
        unit: "Unidade demonstrativa",
        status: "Aguardando retorno (candidato)",
        outcome: "Acompanhamento necessário (exemplo)",
        updatedAt: "Sem data real",
      },
    },
  ],
  flow: [
    "Pesquisar e selecionar uma referência fictícia do cadastro central; não criar uma segunda ficha de beneficiário.",
    "Associar serviço e unidade demonstrativos. Modalidade, responsável e elegibilidade do vínculo continuam candidatos.",
    "Registrar início e encerramento apenas na simulação; produção deverá registrar autoria e horários conforme política aprovada.",
    "Selecionar uma situação e um resultado separados; os vocabulários apresentados são candidatos e não regras aprovadas.",
    "Indicar retorno ou próxima ação como rascunho demonstrativo; nenhum lembrete, encaminhamento ou tarefa é enviado.",
    "Revisar o histórico administrativo sem conteúdo clínico; presença ou agendamento, por si só, não cria atendimento.",
  ],
  actions: [
    "Criar rascunho em memória",
    "Pesquisar exemplos fictícios",
    "Revisar resultado administrativo",
    "Consultar retornos candidatos",
  ],
  notice:
    "Protótipo candidato, com exemplos sintéticos e rascunhos somente em memória. Não contém PII ou conteúdo clínico e não conecta API, banco ou persistência. Estados, resultados, campos obrigatórios, modalidades, responsável, tempos, retorno, transições, prazos e alçadas aguardam homologação. Nenhum encaminhamento ou notificação é enviado. Agendamento e presença não criam atendimento automaticamente.",
};
