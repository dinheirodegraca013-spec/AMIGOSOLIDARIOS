import type { PrototypeModule } from "../types";

export const m34: PrototypeModule = {
  id: "M34",
  name: "Business Intelligence",
  group: "Administração e inteligência",
  description:
    "Catálogo demonstrativo de indicadores gerenciais agregados. Nenhum cartão consulta, calcula ou apresenta resultados institucionais.",
  maturity: "proposed",
  screens: [
    "Painel geral — estrutura",
    "Atendimentos e solicitações — definição pendente",
    "Recepção — definição pendente",
    "Saúde — bloqueado",
    "Home Care — bloqueado",
    "Transporte — definição pendente",
    "Benefícios e estoque — definição pendente",
    "Financeiro — bloqueado",
    "Territorial — bloqueado",
    "Dicionário e governança dos indicadores",
  ],
  metrics: [
    {
      label: "Pessoas únicas — demonstrativo",
      value: "—",
      note: "Fonte, período, escopo e regra de deduplicação não homologados",
    },
    {
      label: "Visitas — demonstrativo",
      value: "—",
      note: "Definição de visita, fonte, período e unidade aguardam homologação",
    },
    {
      label: "Solicitações — demonstrativo",
      value: "—",
      note: "Protocolos, estados e regra de contagem aguardam homologação",
    },
    {
      label: "Atendimentos — demonstrativo",
      value: "—",
      note: "Critério de conclusão, fonte e período aguardam homologação",
    },
  ],
  fields: [],
  columns: [
    { id: "indicator", label: "Indicador candidato" },
    { id: "source", label: "Fonte candidata" },
    { id: "definition", label: "Fórmula e escopo" },
    { id: "status", label: "Gate de uso" },
  ],
  records: [
    {
      id: "M34-demo-people",
      values: {
        indicator: "Pessoas únicas — exemplo visual",
        source: "CRM Social (M03) — não conectado",
        definition: "Deduplicação, período e escopo não homologados",
        status: "Somente estrutura; sem resultado",
      },
    },
    {
      id: "M34-demo-visits",
      values: {
        indicator: "Visitas concluídas — exemplo de catálogo",
        source: "Recepção (M05) — não conectada",
        definition: "Estados incluídos, período e unidade não homologados",
        status: "Somente estrutura; sem resultado",
      },
    },
    {
      id: "M34-demo-requests",
      values: {
        indicator: "Solicitações por serviço — exemplo de catálogo",
        source: "Solicitações (M07) — não conectadas",
        definition: "Unidade de contagem e filtros de unidade não homologados",
        status: "Somente estrutura; sem resultado",
      },
    },
    {
      id: "M34-demo-sensitive",
      values: {
        indicator: "Saúde, assistência e território — categorias bloqueadas",
        source: "Módulos especializados — não conectados",
        definition:
          "Finalidade, agregação mínima e proteção contra reidentificação pendentes",
        status: "Indisponível até aprovação institucional",
      },
    },
    {
      id: "M34-demo-finance",
      values: {
        indicator: "Financeiro — categoria bloqueada",
        source: "ERP — não conectado",
        definition: "Fonte, fórmula e alçada de acesso pendentes",
        status: "Indisponível até aprovação institucional",
      },
    },
  ],
  flow: [
    "Registrar cada pergunta gerencial e o requisito do qual deriva; não inferir resultado a partir de cartões visuais.",
    "Definir fonte autorizada, evento de origem, unidade de contagem, estados incluídos, período e fuso horário para cada indicador.",
    "Homologar fórmula, filtros por instituição/unidade/setor e tratamento de dados ausentes, cancelados ou duplicados.",
    "Submeter dados clínicos, financeiros e territoriais a avaliação de finalidade, papel, limiar de agregação e risco de reidentificação.",
    "Validar consultas com dados sintéticos e comparar resultados com casos de referência aprovados.",
    "Integrar apenas depois da aprovação institucional, dos contratos dos módulos de origem e das políticas de acesso correspondentes.",
  ],
  actions: [
    "Visualizar catálogo de indicadores",
    "Revisar gates de governança",
  ],
  notice:
    "Protótipo visual sem dados reais, cálculos, API ou persistência. Indicadores sensíveis, clínicos, financeiros e territoriais permanecem indisponíveis até definição e homologação institucional de fonte, fórmula, escopo e proteção contra reidentificação.",
};
