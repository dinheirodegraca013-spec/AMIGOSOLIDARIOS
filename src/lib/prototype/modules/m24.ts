import type { PrototypeModule } from "../types";

export const m24: PrototypeModule = {
  id: "M24",
  name: "Eventos e ações sociais",
  group: "Programas e recursos",
  description:
    "Protótipo visual para planejamento de eventos e ações sociais. Não registra operações reais.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Registros demonstrativos",
    "Nova simulação",
    "Pendências de definição",
  ],
  metrics: [
    {
      label: "Eventos reais",
      value: "0",
      note: "Nenhum dado institucional é carregado",
    },
    {
      label: "Inscrições e presença",
      value: "Desativadas",
      note: "Não há coleta nem check-in neste protótipo",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Dados demonstrativos ficam somente nesta tela",
    },
  ],
  fields: [
    {
      id: "title",
      label: "Nome do evento (exemplo)",
      kind: "text",
      placeholder: "Ex.: Mutirão comunitário",
    },
    {
      id: "type",
      label: "Tipo de ação (exemplo)",
      kind: "select",
      options: [
        "Mutirão",
        "Palestra",
        "Oficina",
        "Campanha",
        "Ação comunitária",
      ],
    },
    {
      id: "date",
      label: "Data prevista (proposta)",
      kind: "date",
      proposed: true,
    },
    {
      id: "responsibleTeam",
      label: "Equipe responsável (proposta)",
      kind: "text",
      proposed: true,
    },
  ],
  columns: [
    { id: "title", label: "Ação demonstrativa" },
    { id: "type", label: "Tipo" },
    { id: "status", label: "Condição" },
  ],
  records: [
    {
      id: "M24-demo-1",
      values: {
        title: "Mutirão comunitário (fictício)",
        type: "Mutirão",
        status: "Somente exemplo",
      },
    },
    {
      id: "M24-demo-2",
      values: {
        title: "Oficina comunitária (fictícia)",
        type: "Oficina",
        status: "Somente exemplo",
      },
    },
  ],
  flow: [],
  actions: ["Pré-visualizar dados fictícios", "Consultar definições pendentes"],
  notice:
    "Protótipo visual em memória, sem persistência, inscrições, capacidade, presença, custos, benefícios ou comunicação. Datas e equipe são campos propostos. Regras operacionais e permissões aguardam homologação institucional.",
};
