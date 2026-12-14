import type { PrototypeModule } from "../types";

export const m35: PrototypeModule = {
  id: "M35",
  name: "Inteligência artificial gerencial",
  group: "Administração e inteligência",
  description:
    "Painel visual para futura análise gerencial assistida, ainda sem processamento de IA.",
  maturity: "base",
  screens: [
    "Visão geral demonstrativa",
    "Fontes autorizadas (pendente)",
    "Saídas e revisão humana (desativado)",
  ],
  metrics: [
    {
      label: "IA conectada",
      value: "Não",
      note: "Nenhum modelo ou provedor está integrado",
    },
    {
      label: "Fontes de dados",
      value: "0",
      note: "Nenhuma fonte institucional configurada",
    },
    {
      label: "Processamentos",
      value: "0",
      note: "Prompts e dados não são enviados nem processados",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [],
  columns: [
    {
      id: "area",
      label: "Área",
    },
    {
      id: "status",
      label: "Situação",
    },
    {
      id: "availability",
      label: "Disponibilidade",
    },
  ],
  records: [
    {
      id: "M35-demo-fontes",
      values: {
        area: "Fontes autorizadas",
        status: "Aguardando homologação",
        availability: "Não configuradas",
      },
    },
    {
      id: "M35-demo-saidas",
      values: {
        area: "Relatórios assistidos",
        status: "Desativado",
        availability: "Nenhuma saída gerada",
      },
    },
  ],
  flow: [],
  actions: [
    "Gerar relatório (desativado)",
    "Configurar fontes (pendente de aprovação)",
  ],
  notice:
    "Protótipo visual com dados demonstrativos. Nenhuma IA ou fonte de dados está conectada; prompts, prontuários e dados institucionais não são enviados nem processados. Uso depende de homologação institucional, incluindo fontes autorizadas e revisão humana.",
};
