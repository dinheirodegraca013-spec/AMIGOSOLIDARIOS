import type { PrototypeModule } from "../types";

export const m31: PrototypeModule = {
  id: "M31",
  name: "Ouvidoria e satisfação",
  group: "Administração e inteligência",
  description:
    "Protótipo visual de ouvidoria e satisfação para revisar categorias, triagem e indicadores agregados. Não recebe manifestações nem consulta dados institucionais.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "Categorias candidatas",
    "Acompanhamento demonstrativo",
    "Indicadores e critérios pendentes",
  ],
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
    {
      label: "Pesquisas de satisfação",
      value: "Desativadas",
      note: "Instrumento, consentimento, amostra e cálculo aguardam homologação",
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
    {
      id: "state",
      label: "Estado demonstrativo",
    },
  ],
  records: [
    {
      id: "M31-demo-1",
      values: {
        category: "Reclamações (fictício)",
        count: "5 (fictício)",
        period: "Período de demonstração",
        state: "Exemplo agregado; sem registros individuais",
      },
    },
    {
      id: "M31-demo-2",
      values: {
        category: "Sugestões (fictício)",
        count: "3 (fictício)",
        period: "Período de demonstração",
        state: "Exemplo agregado; sem registros individuais",
      },
    },
    {
      id: "M31-demo-3",
      values: {
        category: "Elogios (fictício)",
        count: "2 (fictício)",
        period: "Período de demonstração",
        state: "Exemplo agregado; sem registros individuais",
      },
    },
    {
      id: "M31-demo-4",
      values: {
        category: "Dúvidas e pedidos de informação (fictício)",
        count: "2 (fictício)",
        period: "Período de demonstração",
        state: "Exemplo agregado; sem registros individuais",
      },
    },
  ],
  flow: [
    "Classificação e protocolo de manifestações permanecem pendentes de definição institucional.",
    "Triagem, responsável, prazo e resposta só poderão ser habilitados após aprovar fluxo, alçadas e auditoria.",
    "Dados pessoais, relatos individuais e informações clínicas não são exibidos neste protótipo.",
    "Indicadores precisam de fonte, período, regra de contagem, supressão de grupos pequenos e perfil autorizado.",
    "Pesquisa de satisfação permanece desativada até homologar instrumento, finalidade, consentimento e retenção.",
    "Nenhum canal recebe, encaminha ou responde manifestações; nenhuma notificação externa é enviada.",
  ],
  actions: [
    "Visualizar indicadores fictícios",
    "Filtrar categorias demonstrativas",
    "Revisar critérios de homologação",
  ],
  notice:
    "Protótipo visual sem API, formulário, envio ou persistência. Números e categorias são fictícios e não medem impacto real. Classificação, protocolo, fluxo, fonte, período, acesso, anonimização, retenção e metodologia de satisfação dependem de homologação institucional. Recebimento anônimo permanece desativado até a decisão D00-22.",
};
