import type { PrototypeModule } from "../types";

export const m27: PrototypeModule = {
  id: "M27",
  name: "Patrimônio e manutenção",
  group: "Administração e inteligência",
  description:
    "Protótipo visual para organizar informações candidatas de patrimônio, custódia e manutenção.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Cadastro demonstrativo",
    "Inventário demonstrativo",
    "Definições pendentes",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Nenhum bem ou dado institucional é carregado",
    },
    {
      label: "Registros de exemplo",
      value: "2",
      note: "Itens fictícios apenas para visualizar a tabela",
    },
    {
      label: "Movimentações",
      value: "Desativadas",
      note: "Transferência, empréstimo e baixa não são executados",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Critérios, alçadas e integração ainda dependem de decisão institucional",
    },
  ],
  fields: [
    {
      id: "assetLabel",
      label: "Identificação demonstrativa",
      kind: "text",
      placeholder: "Exemplo visual — não usar código real",
      proposed: true,
    },
    {
      id: "assetClass",
      label: "Classe do bem",
      kind: "select",
      options: [
        "Não definida",
        "Bem durável (proposta)",
        "Consumível (proposta)",
      ],
      proposed: true,
    },
    {
      id: "custodyBasis",
      label: "Base de posse ou custódia",
      kind: "select",
      options: [
        "Não definida",
        "Compra documentada (proposta)",
        "Doação (proposta)",
        "Locação ou cessão (proposta)",
        "Sob custódia (proposta)",
      ],
      proposed: true,
    },
    {
      id: "unitOrLocation",
      label: "Unidade ou localização patrimonial",
      kind: "text",
      placeholder: "Pendente de definição institucional",
      proposed: true,
    },
    {
      id: "condition",
      label: "Condição do bem",
      kind: "select",
      options: ["Não definida", "Exemplo — sem classificação"],
      proposed: true,
    },
  ],
  columns: [
    { id: "title", label: "Item fictício" },
    { id: "assetClass", label: "Classe (proposta)" },
    { id: "custodyBasis", label: "Posse/custódia (pendente)" },
    { id: "location", label: "Localização (não definida)" },
  ],
  records: [
    {
      id: "M27-demo-1",
      values: {
        title: "Exemplo visual A",
        assetClass: "Não classificada",
        custodyBasis: "Não definida",
        location: "Não definida",
      },
    },
    {
      id: "M27-demo-2",
      values: {
        title: "Exemplo visual B",
        assetClass: "Não classificada",
        custodyBasis: "Não definida",
        location: "Não definida",
      },
    },
  ],
  flow: [
    "Cadastro e identificação patrimonial — proposta",
    "Classe, posse/custódia e localização — aguardam homologação",
    "Transferências, empréstimos, manutenção e baixa — não operacionais",
    "Relação de veículos com M18 — pendente de definição canônica",
  ],
  actions: ["Visualizar campos candidatos", "Consultar decisões pendentes"],
  notice:
    "Protótipo visual local com exemplos fictícios. Não coleta nem persiste dados, não consulta API e não executa cadastro, empréstimo, transferência, manutenção ou baixa. Classes, campos, alçadas, histórico e relação com M18 aguardam homologação institucional (D00-19 e D00-21).",
};
