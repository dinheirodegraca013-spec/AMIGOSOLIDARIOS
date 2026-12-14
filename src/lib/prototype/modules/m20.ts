import type { PrototypeModule } from "../types";

export const m20: PrototypeModule = {
  id: "M20",
  name: "Benefícios e cestas básicas",
  group: "Programas e recursos",
  description:
    "Protótipo visual candidato para acompanhar solicitações de benefícios, sem decisão ou operação real.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Solicitações demonstrativas",
    "Fluxo candidato",
    "Definições pendentes",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Somente exemplos visuais; nenhum dado de beneficiário",
    },
    {
      label: "Concessões",
      value: "—",
      note: "Não calculadas nem registradas pelo protótipo",
    },
    {
      label: "Integração com estoque",
      value: "Desativada",
      note: "Reserva e baixa não são executadas",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Critérios e alçadas aguardam decisão institucional",
    },
  ],
  fields: [],
  columns: [
    { id: "title", label: "Solicitação demonstrativa" },
    { id: "category", label: "Categoria candidata" },
    { id: "stage", label: "Etapa do fluxo candidato" },
    { id: "updatedAt", label: "Atualização" },
  ],
  records: [
    {
      id: "M20-demo-1",
      values: {
        title: "Exemplo visual A",
        category: "Cesta básica",
        stage: "Exemplo — sem decisão",
        updatedAt: "—",
      },
    },
    {
      id: "M20-demo-2",
      values: {
        title: "Exemplo visual B",
        category: "Material escolar",
        stage: "Exemplo — sem decisão",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Solicitação (candidata)",
    "Avaliação humana (critérios pendentes)",
    "Aprovação (alçada pendente)",
    "Reserva (integração desativada)",
    "Agendamento (regras pendentes)",
    "Entrega e comprovação (não operacionais)",
    "Encerramento (candidato)",
  ],
  actions: ["Visualizar fluxo candidato", "Consultar definições pendentes"],
  notice:
    "Protótipo visual com dados fictícios. Não coleta nem persiste dados, não avalia elegibilidade, não aprova, reserva ou entrega benefícios. Critérios objetivos, evidências, períodos, prioridades, alçadas, revisão/recurso e integração com estoque dependem da homologação institucional (D00-07). Nenhum critério político ou inferência de perfil é permitido.",
};
