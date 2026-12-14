import type { PrototypeModule } from "../types";

export const m30: PrototypeModule = {
  id: "M30",
  name: "Ocorrências e incidentes",
  group: "Administração e inteligência",
  description:
    "Prévia visual de registros operacionais, sem abertura de ocorrência ou investigação.",
  maturity: "candidate",
  screens: [
    "Painel ilustrativo",
    "Exemplos sintéticos",
    "Estrutura do registro",
    "Pendências de homologação",
  ],
  metrics: [
    {
      label: "Dados operacionais",
      value: "Indisponíveis",
      note: "Nenhuma ocorrência real é consultada",
    },
    {
      label: "Registro e investigação",
      value: "Desativados",
      note: "Esta tela não recebe relatos nem atribui responsáveis",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Taxonomia, alçadas, acesso e retenção precisam de aprovação",
    },
  ],
  fields: [],
  columns: [
    {
      id: "reference",
      label: "Referência ilustrativa",
    },
    {
      id: "classification",
      label: "Classificação",
    },
    {
      id: "access",
      label: "Acesso",
    },
  ],
  records: [
    {
      id: "M30-example-1",
      values: {
        reference: "Exemplo sintético A",
        classification: "A definir após homologação",
        access: "Não operacional",
      },
    },
    {
      id: "M30-example-2",
      values: {
        reference: "Exemplo sintético B",
        classification: "A definir após homologação",
        access: "Não operacional",
      },
    },
  ],
  flow: [],
  actions: ["Ver estrutura demonstrativa", "Consultar pendências"],
  notice:
    "Protótipo visual somente leitura, sem API ou persistência. Não registra relatos, denúncias ou dados pessoais. Taxonomia, severidade, responsáveis, acesso, resposta e retenção dependem de homologação institucional; o fluxo operacional permanece bloqueado.",
};
