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
    "Pendências por solicitação",
    "Novo acompanhamento (simulação)",
    "Linha do tempo demonstrativa",
    "Prazos e SLA (bloqueados)",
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
    {
      label: "Atrasos calculados",
      value: "—",
      note: "Não há cálculo enquanto prazo e calendário não forem aprovados",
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
      id: "followUpStatus",
      label: "Situação do acompanhamento (proposta)",
      kind: "select",
      options: [
        "Aguardando definição institucional",
        "Aguardando retorno (proposta)",
        "Concluído (proposta)",
      ],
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
      id: "nextAction",
      label: "Próxima providência (proposta)",
      kind: "text",
      placeholder: "Exemplo fictício; sem automatização",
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
      id: "followUpStatus",
      label: "Situação (demonstrativa)",
    },
    {
      id: "dueAt",
      label: "Prazo (sem cálculo automático)",
    },
    {
      id: "nextAction",
      label: "Próxima providência (fictícia)",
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
        followUpStatus: "Aguardando definição institucional",
        dueAt: "Não definido",
        nextAction: "Revisar pendência (exemplo fictício)",
        updatedAt: "Sem eventos reais",
      },
    },
    {
      id: "M10-demo-2",
      values: {
        requestReference: "SOL-EXEMPLO-02",
        followUpItem: "Registrar retorno (exemplo fictício)",
        responsibleUser: "Não atribuído",
        followUpStatus: "Aguardando definição institucional",
        dueAt: "Não definido",
        nextAction: "Registrar retorno (exemplo fictício)",
        updatedAt: "Sem eventos reais",
      },
    },
  ],
  flow: [
    "Localizar uma solicitação fictícia e conferir o vínculo antes de iniciar o acompanhamento",
    "Registrar a pendência e a próxima providência como rascunho demonstrativo",
    "Responsável, situação e prazo são apenas campos candidatos; nenhuma atribuição real é feita",
    "Consultar a linha do tempo demonstrativa sem alterar solicitações ou atendimentos",
    "Relacionar retorno e resultado ao atendimento administrativo somente após definição do contrato M06",
    "Cálculo de atraso/SLA, alertas e escalonamentos permanecem bloqueados até homologação de calendário, estados, pausa e regras",
    "Dias úteis, fuso horário, prazo inicial e efeitos de reabertura ainda não estão definidos",
  ],
  actions: [
    "Localizar solicitação fictícia",
    "Criar rascunho de acompanhamento (somente nesta tela)",
    "Consultar linha do tempo demonstrativa",
    "Revisar critérios pendentes de SLA",
  ],
  notice:
    "Candidato visual do M10. Exibe somente exemplos fictícios: não coleta PII, não acessa dados, não persiste registros e não calcula prazos, atrasos ou SLA. Responsáveis, permissões, estados e regras aguardam homologação institucional.",
};
