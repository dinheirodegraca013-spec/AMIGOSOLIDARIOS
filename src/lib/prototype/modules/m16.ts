import type { PrototypeModule } from "../types";

export const m16: PrototypeModule = {
  id: "M16",
  name: "Equipes externas",
  group: "Saúde e logística",
  description:
    "Demonstração da organização de equipes externas e das atividades que poderão ser atribuídas após definição e homologação das regras institucionais.",
  maturity: "proposed",
  screens: [
    "Resumo demonstrativo",
    "Equipes (exemplos)",
    "Atividades e atribuições (proposta)",
    "Ocorrências (proposta)",
    "Regras e homologação",
  ],
  metrics: [
    {
      label: "Equipes demonstrativas",
      value: "0",
      note: "Exemplos sem nomes, contatos ou localização real",
    },
    {
      label: "Atribuições reais",
      value: "Desativadas",
      note: "Sem agenda, escala ou despacho operacional",
    },
    {
      label: "Regras institucionais",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "teamName",
      label: "Identificação da equipe (rascunho)",
      kind: "text",
      placeholder: "Exemplo fictício, como Equipe Norte",
      proposed: true,
    },
    {
      id: "unit",
      label: "Unidade de referência (fictícia)",
      kind: "text",
      placeholder: "Unidade demonstrativa, sem endereço real",
      proposed: true,
    },
    {
      id: "activity",
      label: "Tipo de atividade externa (rascunho)",
      kind: "text",
      placeholder: "Ex.: visita programada — exemplo fictício",
      proposed: true,
    },
    {
      id: "period",
      label: "Período pretendido (sem escala confirmada)",
      kind: "text",
      placeholder: "Período fictício; datas e regras ainda não definidos",
      proposed: true,
    },
    {
      id: "assignmentPurpose",
      label: "Finalidade da atribuição (rascunho)",
      kind: "text",
      placeholder: "Descrever finalidade sem identificar beneficiários",
      proposed: true,
    },
    {
      id: "occurrence",
      label: "Observação operacional (rascunho)",
      kind: "textarea",
      placeholder: "Somente texto fictício; sem endereço ou dado pessoal",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "team",
      label: "Equipe (fictícia)",
    },
    {
      id: "activity",
      label: "Atividade (exemplo)",
    },
    {
      id: "period",
      label: "Período (não confirmado)",
    },
    {
      id: "status",
      label: "Situação demonstrativa",
    },
  ],
  records: [
    {
      id: "M16-demo-1",
      values: {
        team: "Equipe demonstrativa A",
        activity: "Visita programada (cenário fictício)",
        period: "Não definido",
        status: "Proposta — sem atribuição real",
      },
    },
    {
      id: "M16-demo-2",
      values: {
        team: "Equipe demonstrativa B",
        activity: "Ação externa (cenário fictício)",
        period: "Não definido",
        status: "Proposta — sem atribuição real",
      },
    },
  ],
  flow: [
    "Visualizar equipe e unidade de referência fictícias",
    "Definir composição, funções e responsável institucional antes de habilitar equipes reais",
    "Revisar a atividade solicitada e sua finalidade sem registrar dados de beneficiários nesta demonstração",
    "Definir critérios de disponibilidade, escala, atribuição e cancelamento; nenhuma agenda é gravada",
    "Registrar ocorrência somente após aprovação de campos, acesso, retenção e vínculo com processo institucional",
    "Homologar regras e permissões antes de qualquer uso operacional",
  ],
  actions: [
    "Consultar equipes fictícias",
    "Revisar atribuições propostas",
    "Revisar ocorrências propostas",
  ],
  notice:
    "Protótipo demonstrativo com conteúdo fictício. Não registra pessoas, endereços, localização, escalas, atribuições ou ocorrências; não despacha equipes, integra serviços ou persiste rascunhos. Composição das equipes, funções, disponibilidade, agenda, autorização de acesso, retenção e fluxo de ocorrências aguardam definição e homologação institucional.",
};
