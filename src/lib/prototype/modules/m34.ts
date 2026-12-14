import type { PrototypeModule } from "../types";

export const m34: PrototypeModule = {
  id: "M34",
  name: "Business Intelligence",
  group: "Administração e inteligência",
  description:
    "Protótipo visual de dashboards. Os cartões e quadros abaixo não consultam nem calculam dados do sistema.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "Operação demonstrativa",
    "Recepção demonstrativa",
    "Saúde — indisponível",
    "Home Care — indisponível",
    "Transporte — indisponível",
    "Benefícios e estoque — indisponíveis",
    "Financeiro — indisponível",
    "Territorial — indisponível",
  ],
  metrics: [
    {
      label: "Pessoas únicas — demonstrativo",
      value: "—",
      note: "Fórmula e deduplicação aguardam homologação",
    },
    {
      label: "Visitas — demonstrativo",
      value: "—",
      note: "Fonte e período aguardam homologação",
    },
    {
      label: "Solicitações — demonstrativo",
      value: "—",
      note: "Unidade de contagem e estados aguardam homologação",
    },
    {
      label: "Atendimentos — demonstrativo",
      value: "—",
      note: "Critério de atendimento realizado aguarda homologação",
    },
  ],
  fields: [],
  columns: [
    { id: "indicator", label: "Indicador demonstrativo" },
    { id: "source", label: "Fonte" },
    { id: "definition", label: "Definição" },
    { id: "status", label: "Disponibilidade" },
  ],
  records: [
    {
      id: "M34-demo-people",
      values: {
        indicator: "Pessoas únicas — exemplo visual",
        source: "Não conectada",
        definition: "Não definida",
        status: "Aguardando homologação",
      },
    },
    {
      id: "M34-demo-visits",
      values: {
        indicator: "Visitas — exemplo visual",
        source: "Não conectada",
        definition: "Não definida",
        status: "Aguardando homologação",
      },
    },
    {
      id: "M34-demo-requests",
      values: {
        indicator: "Solicitações — exemplo visual",
        source: "Não conectada",
        definition: "Não definida",
        status: "Aguardando homologação",
      },
    },
  ],
  flow: [
    "Definir fonte e unidade de contagem",
    "Homologar fórmula, período e fuso",
    "Aprovar acesso e limiar contra reidentificação",
    "Validar os indicadores com dados sintéticos",
    "Integrar após os gates institucionais",
  ],
  actions: ["Visualizar estrutura demonstrativa"],
  notice:
    "Protótipo visual sem dados reais, cálculos, API ou persistência. Indicadores sensíveis, clínicos, financeiros e territoriais permanecem indisponíveis até definição e homologação institucional de fonte, fórmula, escopo e proteção contra reidentificação.",
};
