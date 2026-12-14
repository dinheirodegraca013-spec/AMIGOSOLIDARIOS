import type { PrototypeModule } from "../types";

export const m26: PrototypeModule = {
  id: "M26",
  name: "Tarefas e processos internos",
  group: "Programas e recursos",
  description:
    "Protótipo visual para organizar demandas administrativas internas. Os exemplos são fictícios e não criam nem persistem tarefas.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "Quadro por etapa (demonstrativo)",
    "Dependências e responsáveis (fictícios)",
    "Histórico e aprovações (indisponíveis)",
    "Definições pendentes",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Somente registros sintéticos locais",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API, banco, notificações ou anexos",
    },
    {
      label: "Estados e prazos",
      value: "Candidatos",
      note: "Sem transições ou cálculos operacionais",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  // No editable fields: ownership, deadlines, transitions and delegation await approval.
  fields: [],
  columns: [
    { id: "title", label: "Tarefa demonstrativa" },
    { id: "status", label: "Situação candidata" },
    { id: "area", label: "Área fictícia" },
    { id: "dependency", label: "Dependência demonstrativa" },
  ],
  records: [
    {
      id: "M26-demo-1",
      values: {
        title: "Revisar procedimento interno (exemplo)",
        status: "A fazer — candidato",
        area: "Recepção — cenário sintético",
        dependency: "Aguardando definição institucional",
      },
    },
    {
      id: "M26-demo-2",
      values: {
        title: "Organizar materiais de reunião (exemplo)",
        status: "Em andamento — candidato",
        area: "Administração — cenário sintético",
        dependency: "Nenhuma definida",
      },
    },
    {
      id: "M26-demo-3",
      values: {
        title: "Conferir lista de itens (exemplo)",
        status: "Aguardando terceiros — candidato",
        area: "Estoque — cenário sintético",
        dependency: "Retorno fictício de outra equipe",
      },
    },
    {
      id: "M26-demo-4",
      values: {
        title: "Concluir atividade de demonstração",
        status: "Concluída — candidato",
        area: "Processo interno — cenário sintético",
        dependency: "Concluída somente na ilustração",
      },
    },
  ],
  flow: [
    "Abrir o quadro demonstrativo e localizar uma tarefa por etapa ou área; os registros não correspondem a trabalho real.",
    "Examinar a relação ilustrativa entre tarefa e dependência, sem atribuir responsável ou prazo institucional.",
    "Revisar a proposta de escopo: tarefas, subtarefas, checklists, responsáveis, prazos, prioridades e dependências.",
    "Comentários, anexos, aprovações, recorrência e transições de estado permanecem desativados até definição de regras, alçadas e retenção.",
    "Uma futura notificação dependerá da homologação de M33 e não poderá expor conteúdo fora das permissões existentes.",
  ],
  actions: [
    "Visualizar quadro demonstrativo",
    "Filtrar exemplos sintéticos",
    "Revisar dependências candidatas",
    "Consultar definições pendentes",
  ],
  notice:
    "Protótipo somente visual, com dados fictícios e sem coleta ou armazenamento. Responsáveis, delegações, prazos/calendário, transições, aprovações, recorrência, anexos, retenção e permissões dependem de homologação institucional. Nenhuma ação executa fluxo real.",
};
