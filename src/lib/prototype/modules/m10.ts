import type { PrototypeModule } from "../types";

export const m10: PrototypeModule = {
  id: "M10",
  name: "Acompanhamentos e SLA",
  group: "Operação social",
  description:
    "Protótipo candidato para acompanhamento manual de solicitações. Cálculos, alertas e regras de prazo não estão homologados.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Acompanhamentos manuais",
    "Novo acompanhamento (simulação)",
    "Histórico demonstrativo",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Nenhum dado real é carregado",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Protótipo visual; não grava nem consulta solicitações",
    },
    {
      label: "Cálculo de SLA",
      value: "Bloqueado",
      note: "Aguardando calendário, estados e regras homologados",
    },
  ],
  fields: [
    {
      id: "requestReference",
      label: "Solicitação vinculada",
      kind: "text",
      placeholder: "Exemplo: SOL-0001 (fictício)",
      proposed: true,
    },
    {
      id: "followUpItem",
      label: "Pendência / acompanhamento",
      kind: "textarea",
      placeholder: "Exemplo fictício, sem dados pessoais ou clínicos",
      proposed: true,
    },
    {
      id: "responsibleUser",
      label: "Responsável",
      kind: "select",
      options: ["Selecionar responsável (simulação)"],
      proposed: true,
    },
    {
      id: "dueAt",
      label: "Prazo informado manualmente",
      kind: "date",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "requestReference",
      label: "Solicitação (fictícia)",
    },
    {
      id: "followUpItem",
      label: "Pendência demonstrativa",
    },
    {
      id: "responsibleUser",
      label: "Responsável (não atribuído)",
    },
    {
      id: "dueAt",
      label: "Prazo (sem cálculo automático)",
    },
    {
      id: "updatedAt",
      label: "Histórico",
    },
  ],
  records: [
    {
      id: "M10-demo-1",
      values: {
        requestReference: "SOL-EXEMPLO-01",
        followUpItem: "Aguardar documento (exemplo fictício)",
        responsibleUser: "Não atribuído",
        dueAt: "Não definido",
        updatedAt: "Sem eventos reais",
      },
    },
    {
      id: "M10-demo-2",
      values: {
        requestReference: "SOL-EXEMPLO-02",
        followUpItem: "Registrar retorno (exemplo fictício)",
        responsibleUser: "Não atribuído",
        dueAt: "Não definido",
        updatedAt: "Sem eventos reais",
      },
    },
  ],
  flow: [
    "Parte 05: vincular acompanhamento manual a uma solicitação",
    "Parte 05: registrar responsável, pendência, prazo informado e histórico",
    "Parte 06: relacionar retorno e resultado ao atendimento administrativo",
    "Cálculo de atraso/SLA e alertas: bloqueados até homologação de calendário, estados e regras",
    "Pausas, dias úteis e escalonamentos: não definidos neste protótipo",
  ],
  actions: ["Nova simulação (sem salvar)", "Consultar histórico demonstrativo"],
  notice:
    "Candidato visual do M10. Exibe somente exemplos fictícios: não coleta PII, não acessa dados, não persiste registros e não calcula prazos, atrasos ou SLA. Responsáveis, permissões, estados e regras aguardam homologação institucional.",
};
