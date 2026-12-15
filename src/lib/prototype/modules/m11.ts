import type { PrototypeModule } from "../types";

export const m11: PrototypeModule = {
  id: "M11",
  name: "Agenda integrada",
  group: "Operação social",
  description:
    "Agenda demonstrativa por serviço, unidade, profissional e modalidade. Mostra exemplos de horários sem criar reservas.",
  maturity: "proposed",
  screens: [
    "Agenda do dia — exemplos",
    "Semana — exemplos",
    "Mês — exemplos",
    "Disponibilidade — simulada",
    "Conflitos — revisão pendente",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Nenhum beneficiário ou compromisso real é exibido",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Nenhum envio ou persistência",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Grade, capacidade, fuso e papéis ainda não aprovados",
    },
  ],
  fields: [
    {
      id: "service",
      label: "Serviço",
      kind: "select",
      options: [
        "Psicologia — exemplo fictício",
        "Fisioterapia — exemplo fictício",
        "Atendimento administrativo — exemplo fictício",
      ],
      proposed: true,
    },
    {
      id: "modality",
      label: "Modalidade",
      kind: "select",
      options: [
        "Na unidade — exemplo fictício",
        "Domiciliar — proposta, sem operação",
      ],
      proposed: true,
    },
    {
      id: "unit",
      label: "Unidade",
      kind: "select",
      options: ["Unidade Centro — fictícia", "Unidade Norte — fictícia"],
      proposed: true,
    },
    {
      id: "professional",
      label: "Profissional",
      kind: "select",
      options: ["Profissional Alfa — fictício", "Profissional Beta — fictício"],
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
      placeholder: "Exemplo de faixa; grade, intervalo e fuso aguardam decisão",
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
      options: [
        "Exemplo visual — sem reserva",
        "Conflito simulado — requer revisão",
      ],
      proposed: true,
    },
  ],
  columns: [
    { id: "service", label: "Serviço" },
    { id: "unit", label: "Unidade" },
    { id: "professional", label: "Profissional" },
    { id: "date", label: "Data demonstrativa" },
    { id: "slot", label: "Faixa ilustrativa" },
    { id: "status", label: "Estado simulado" },
  ],
  records: [
    {
      id: "M11-demo-a",
      values: {
        service: "Psicologia — exemplo fictício",
        unit: "Unidade Centro — fictícia",
        professional: "Profissional Alfa — fictício",
        date: "Data ilustrativa 01",
        slot: "Manhã · faixa 01 (simulada)",
        status: "Disponibilidade simulada; não reservada",
      },
    },
    {
      id: "M11-demo-b",
      values: {
        service: "Fisioterapia — exemplo fictício",
        unit: "Unidade Norte — fictícia",
        professional: "Profissional Beta — fictício",
        date: "Data ilustrativa 02",
        slot: "Tarde · faixa 02 (simulada)",
        status: "Conflito ilustrativo; nenhuma ação executada",
      },
    },
  ],
  flow: [
    "Filtrar exemplos por serviço, unidade, modalidade e profissional; os nomes e resultados são fictícios.",
    "Revisar horário, duração, fuso, intervalo e recurso necessário; esses critérios não estão definidos no protótipo.",
    "Exibir um conflito apenas como cenário de revisão: não há bloqueio de agenda nem verificação concorrente.",
    "Simular visualização diária, semanal e mensal sem consultar compromissos reais.",
    "Reserva, cancelamento, reagendamento, lembrete e retorno permanecem desativados até definição de regras, permissões e auditoria.",
  ],
  actions: [
    "Alternar visões demonstrativas",
    "Filtrar por serviço e unidade (somente exemplos)",
    "Revisar conflito simulado",
  ],
  notice:
    "Protótipo demonstrativo: dados, unidades, profissionais, datas e faixas são fictícios. Filtros e navegação não consultam nem alteram uma agenda. Não envia, reserva ou armazena dados. Fuso, grade, duração, capacidade, regras de conflito, cancelamentos, reagendamentos, recursos, notificações e permissões aguardam homologação institucional.",
};
