import type { PrototypeModule } from "../types";

export const m26: PrototypeModule = {
  id: "M26",
  name: "Tarefas e processos internos",
  group: "Programas e recursos",
  description:
    "Protótipo visual de tarefas internas com registros fictícios; não cria nem persiste tarefas.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "Quadro de tarefas (estático)",
    "Detalhes demonstrativos",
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
    { id: "priority", label: "Prioridade" },
    { id: "dueDate", label: "Prazo" },
  ],
  records: [
    {
      id: "M26-demo-1",
      values: {
        title: "Revisar procedimento interno (exemplo)",
        status: "A fazer — candidato",
        priority: "Não definida",
        dueDate: "Não homologado",
      },
    },
    {
      id: "M26-demo-2",
      values: {
        title: "Organizar materiais de reunião (exemplo)",
        status: "Em andamento — candidato",
        priority: "Não definida",
        dueDate: "Não homologado",
      },
    },
    {
      id: "M26-demo-3",
      values: {
        title: "Conferir lista de itens (exemplo)",
        status: "Aguardando terceiros — candidato",
        priority: "Não definida",
        dueDate: "Não homologado",
      },
    },
    {
      id: "M26-demo-4",
      values: {
        title: "Concluir atividade de demonstração",
        status: "Concluída — candidato",
        priority: "Não definida",
        dueDate: "Não homologado",
      },
    },
  ],
  flow: [
    "Escopo previsto: tarefas, subtarefas e checklists",
    "Escopo previsto: responsáveis, prazos, prioridades e dependências",
    "Escopo previsto: comentários, anexos, aprovações e recorrência",
    "Estados listados no catálogo são candidatos; transições aguardam homologação",
    "Notificações dependerão de M33 e não concederão acesso ao conteúdo",
  ],
  actions: ["Visualizar quadro demonstrativo", "Filtrar exemplos"],
  notice:
    "Protótipo somente visual, com dados fictícios e sem coleta ou armazenamento. Responsáveis, delegações, prazos/calendário, transições, aprovações, recorrência, anexos, retenção e permissões dependem de homologação institucional. Nenhuma ação executa fluxo real.",
};
