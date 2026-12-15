import type { PrototypeModule } from "../types";

export const m24: PrototypeModule = {
  id: "M24",
  name: "Eventos e ações sociais",
  group: "Programas e recursos",
  description:
    "Protótipo visual para planejar ações sociais, acompanhar preparação e registrar avaliação demonstrativa, sem operações reais.",
  maturity: "candidate",
  screens: [
    "Painel demonstrativo",
    "Planejamento candidato",
    "Execução — exemplo",
    "Avaliação demonstrativa",
    "Definições pendentes",
  ],
  metrics: [
    {
      label: "Eventos reais",
      value: "0",
      note: "Nenhum dado institucional é carregado",
    },
    {
      label: "Inscrições e presença",
      value: "Desativadas",
      note: "Não há coleta nem check-in neste protótipo",
    },
    {
      label: "Planejamentos demonstrativos",
      value: "2",
      note: "Exemplos fictícios; não são atividades agendadas",
    },
    {
      label: "Inscrições e presença",
      value: "Desativadas",
      note: "Não há coleta nem check-in neste protótipo",
    },
    {
      label: "Integração institucional",
      value: "Desativada",
      note: "Sem API, agenda, equipe ou local conectado",
    },
  ],
  fields: [
    {
      id: "title",
      label: "Nome da ação (exemplo fictício)",
      kind: "text",
      placeholder: "Ex.: Mutirão comunitário",
    },
    {
      id: "type",
      label: "Formato da ação (exemplo)",
      kind: "select",
      options: [
        "Mutirão",
        "Palestra",
        "Oficina",
        "Campanha",
        "Ação comunitária",
      ],
    },
    {
      id: "objective",
      label: "Objetivo da ação (campo candidato)",
      kind: "textarea",
      placeholder: "Não inclua dados pessoais; use apenas texto fictício",
      proposed: true,
    },
    {
      id: "date",
      label: "Data e horário previstos (campo candidato)",
      kind: "date",
      proposed: true,
    },
    {
      id: "location",
      label: "Local previsto (campo candidato)",
      kind: "text",
      placeholder: "Definição de unidade e local aguarda homologação",
      proposed: true,
    },
    {
      id: "responsibleTeam",
      label: "Equipe responsável (campo candidato)",
      kind: "text",
      placeholder: "Vínculos, papéis e alçadas ainda não definidos",
      proposed: true,
    },
  ],
  columns: [
    { id: "title", label: "Ação (fictícia)" },
    { id: "type", label: "Formato demonstrativo" },
    { id: "stage", label: "Etapa ilustrativa" },
    { id: "status", label: "Situação do exemplo" },
  ],
  records: [
    {
      id: "M24-demo-1",
      values: {
        title: "Mutirão comunitário (fictício)",
        type: "Mutirão",
        stage: "Preparação",
        status: "Não agendada — demonstração",
      },
    },
    {
      id: "M24-demo-2",
      values: {
        title: "Oficina comunitária (fictícia)",
        type: "Oficina",
        stage: "Planejamento",
        status: "Aguardaria definição de local — exemplo",
      },
    },
  ],
  flow: [
    "Rascunhar objetivo e formato da ação com valores exclusivamente fictícios.",
    "Definir datas, local, equipe, capacidade, recursos e aprovações após homologação institucional.",
    "Planejar divulgação e eventual inscrição somente depois de aprovar canal, público, consentimento e responsáveis; comunicação está desativada.",
    "Registrar execução e presença apenas após definir procedimento, finalidade, acesso e minimização de dados.",
    "Avaliar resultados agregados com métricas e período aprovados; este protótipo não calcula impacto nem armazena presença.",
  ],
  actions: [
    "Criar rascunho em memória",
    "Revisar etapas de planejamento",
    "Consultar definições pendentes",
  ],
  notice:
    "Demonstração visual em memória. Não agenda nem executa ações e não registra inscrições, beneficiários, presença, custos ou resultados. Datas, local, equipe, capacidade, recursos, inscrições e indicadores são campos ou regras candidatos. Comunicação externa está desativada. Escopo, permissões, retenção, orçamento e critérios de avaliação precisam de homologação institucional.",
};
