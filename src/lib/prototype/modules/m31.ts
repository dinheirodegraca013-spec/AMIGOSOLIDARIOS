import type { PrototypeModule } from "../types";

export const m31: PrototypeModule = {
  id: "M31",
  name: "Ouvidoria e satisfação",
  group: "Administração e inteligência",
  description:
    "Protótipo visual de indicadores agregados de ouvidoria e satisfação, sem conexão a dados.",
  maturity: "proposed",
  screens: ["Visão geral", "Indicadores", "Registros demonstrativos"],
  metrics: [
    {
      label: "Registros recebidos",
      value: "12 (fictício)",
      note: "Valor ilustrativo, sem fonte operacional",
    },
    {
      label: "Em acompanhamento",
      value: "4 (fictício)",
      note: "Exemplo visual; não representa fila ou prazo real",
    },
    {
      label: "Concluídos",
      value: "8 (fictício)",
      note: "Exemplo visual; não representa resultado institucional",
    },
  ],
  fields: [],
  columns: [
    {
      id: "category",
      label: "Categoria",
    },
    {
      id: "count",
      label: "Quantidade ilustrativa",
    },
    {
      id: "period",
      label: "Referência",
    },
  ],
  records: [
    {
      id: "M31-demo-1",
      values: {
        category: "Reclamações (fictício)",
        count: "5 (fictício)",
        period: "Período de demonstração",
      },
    },
    {
      id: "M31-demo-2",
      values: {
        category: "Sugestões (fictício)",
        count: "3 (fictício)",
        period: "Período de demonstração",
      },
    },
  ],
  flow: [
    "Indicadores agregados demonstrativos",
    "Sem conteúdo de relatos ou identificação de pessoas",
    "Pesquisa, fonte, período e acesso aguardam homologação",
  ],
  actions: [
    "Visualizar indicadores fictícios",
    "Filtrar por categoria (demonstração)",
  ],
  notice:
    "Protótipo visual sem API ou persistência. Todos os números são fictícios e não medem impacto real. Fonte, período, acesso, classificação dos relatos e forma de pesquisa precisam de homologação institucional. Relatos anônimos permanecem desativados até a decisão D00-22.",
};
