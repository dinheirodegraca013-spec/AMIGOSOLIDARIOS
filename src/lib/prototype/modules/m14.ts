import type { PrototypeModule } from "../types";

export const m14: PrototypeModule = {
  id: "M14",
  name: "Fisioterapia",
  group: "Saúde e logística",
  description:
    "Protótipo candidato de fisioterapia. Campos e fluxos ainda dependem de aprovação profissional e institucional.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Avaliação e plano (candidatos)",
    "Sessões e evolução (candidatos)",
    "Fluxo demonstrativo",
  ],
  metrics: [
    {
      label: "Registros reais",
      value: "0",
      note: "O protótipo não carrega nem armazena dados clínicos",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API, banco ou persistência",
    },
    {
      label: "Gate profissional",
      value: "Fechado",
      note: "Uso futuro exige profissional habilitado, vínculo e autorização",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Protocolos e critérios clínicos aguardam aprovação",
    },
  ],
  fields: [
    {
      id: "modality",
      label: "Modalidade",
      kind: "select",
      options: ["Presencial", "Domiciliar"],
      proposed: true,
    },
    {
      id: "initialAssessment",
      label: "Avaliação inicial",
      kind: "textarea",
      proposed: true,
    },
    {
      id: "functionalAssessment",
      label: "Avaliação funcional",
      kind: "textarea",
      proposed: true,
    },
    {
      id: "treatmentPlan",
      label: "Plano terapêutico",
      kind: "textarea",
      proposed: true,
    },
    {
      id: "procedures",
      label: "Procedimentos",
      kind: "textarea",
      proposed: true,
    },
    {
      id: "plannedSessions",
      label: "Sessões previstas",
      kind: "number",
      proposed: true,
    },
    {
      id: "completedSessions",
      label: "Sessões realizadas",
      kind: "number",
      proposed: true,
    },
    {
      id: "materialsUsed",
      label: "Materiais utilizados",
      kind: "textarea",
      proposed: true,
    },
    {
      id: "progress",
      label: "Evolução",
      kind: "textarea",
      proposed: true,
    },
    {
      id: "reassessments",
      label: "Reavaliações",
      kind: "textarea",
      proposed: true,
    },
    {
      id: "absences",
      label: "Faltas",
      kind: "number",
      proposed: true,
    },
    {
      id: "returns",
      label: "Retornos",
      kind: "number",
      proposed: true,
    },
    {
      id: "discharge",
      label: "Alta",
      kind: "textarea",
      proposed: true,
    },
  ],
  columns: [
    { id: "item", label: "Item demonstrativo" },
    { id: "modality", label: "Modalidade" },
    { id: "gate", label: "Situação do gate" },
  ],
  records: [],
  flow: [
    "Avaliação inicial e funcional",
    "Plano terapêutico",
    "Sessões previstas e realizadas",
    "Procedimentos, materiais e evolução",
    "Reavaliações, faltas e retornos",
    "Alta",
    "Sequência e regras candidatas; dependem de homologação profissional",
  ],
  actions: ["Visualizar campos candidatos", "Simular navegação sem salvar"],
  notice:
    "Protótipo visual apenas: não coleta nem persiste dados. Não incluir diagnóstico, conduta ou valores clínicos fictícios. Acesso futuro exige profissional habilitado, vínculo assistencial, finalidade e permissões aprovados; critérios de protocolos, autoria, retenção, materiais e alta permanecem pendentes.",
};
