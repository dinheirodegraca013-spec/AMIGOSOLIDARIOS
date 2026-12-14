import type { PrototypeModule } from "../types";

export const m27: PrototypeModule = {
  id: "M27",
  name: "Patrimônio e manutenção",
  group: "Administração e inteligência",
  description:
    "Protótipo visual para organizar informações candidatas de patrimônio, custódia e manutenção.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "Bens e identificação (candidato)",
    "Custódia e localização (pendentes)",
    "Manutenção e histórico (não operacionais)",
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
    {
      id: "custodianRole",
      label: "Responsável pela custódia (papel — proposta)",
      kind: "text",
      placeholder: "Não informe nome real; vínculo e alçada não homologados",
      proposed: true,
    },
    {
      id: "maintenanceStatus",
      label: "Situação de manutenção (proposta)",
      kind: "select",
      options: [
        "Não definida",
        "Sem registro demonstrativo",
        "Aguardando avaliação (exemplo)",
      ],
      proposed: true,
    },
  ],
  columns: [
    { id: "title", label: "Item fictício" },
    { id: "assetClass", label: "Classe (proposta)" },
    { id: "custodyBasis", label: "Posse/custódia (pendente)" },
    { id: "location", label: "Localização (fictícia/pendente)" },
    { id: "condition", label: "Condição (não homologada)" },
    { id: "maintenance", label: "Manutenção (demonstrativa)" },
  ],
  records: [
    {
      id: "M27-demo-1",
      values: {
        title: "Exemplo visual A",
        assetClass: "Não classificada",
        custodyBasis: "Não definida",
        location: "Não definida",
        condition: "Não avaliada",
        maintenance: "Sem dados",
      },
    },
    {
      id: "M27-demo-2",
      values: {
        title: "Exemplo visual B",
        assetClass: "Não classificada",
        custodyBasis: "Não definida",
        location: "Não definida",
        condition: "Não avaliada",
        maintenance: "Sem dados",
      },
    },
  ],
  flow: [
    "Identificar o bem e registrar origem documental — proposta; código, comprovantes e responsável ainda não têm padrão aprovado.",
    "Classificar tipo, estado e localização por unidade — valores e critérios aguardam homologação.",
    "Registrar custódia e movimentações com autoria e datas — apenas o fluxo visual; nenhuma transferência ou empréstimo acontece.",
    "Solicitar avaliação e manutenção; manter o item indisponível enquanto estiver em avaliação — regra candidata, sem execução.",
    "Registrar baixa e preservar histórico — não operacional até definir alçada, justificativa e retenção.",
    "Compatibilizar a fonte patrimonial de veículos com M18 antes de integrar; evitar cadastro duplicado.",
  ],
  actions: [
    "Visualizar ficha patrimonial demonstrativa",
    "Revisar histórico candidato",
    "Consultar decisões pendentes",
  ],
  notice:
    "Protótipo visual local com exemplos fictícios. Não coleta nem persiste dados, não consulta API e não executa cadastro, empréstimo, transferência, manutenção ou baixa. Campos de custódia, responsáveis, documentos, retenção, alçadas, histórico, regras de indisponibilidade e relação canônica com M18 aguardam definição e homologação institucional (D00-19 e D00-21).",
};
