import type { PrototypeModule } from "../types";

export const m14: PrototypeModule = {
  id: "M14",
  name: "Fisioterapia",
  group: "Saúde e logística",
  description:
    "Protótipo candidato de fisioterapia. Campos e fluxos ainda dependem de aprovação profissional e institucional.",
  maturity: "candidate",
  screens: [
    "Visão geral demonstrativa",
    "Fila administrativa (sintética)",
    "Área clínica (bloqueada)",
    "Critérios candidatos",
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
      label: "Fluxo administrativo",
      value: "Demonstrativo",
      note: "Não contém cadastro ou atendimento real",
    },
    {
      label: "Área clínica",
      value: "Bloqueada",
      note: "Sem prontuário, avaliação, plano ou evolução clínica acessíveis",
    },
    {
      label: "Gate profissional",
      value: "Fechado",
      note: "Exige profissional habilitado, vínculo ativo, finalidade e autorização homologados",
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
    { id: "request", label: "Solicitação (exemplo sintético)" },
    { id: "administrativeStatus", label: "Status administrativo" },
    { id: "clinicalStatus", label: "Status clínico" },
    { id: "gate", label: "Autorização profissional" },
  ],
  records: [
    {
      id: "M14-demo-request",
      values: {
        request: "Solicitação sintética de fisioterapia",
        administrativeStatus: "Aguardando validação de vínculo",
        clinicalStatus: "Sem registro clínico",
        gate: "Bloqueado — sem acesso ao conteúdo",
      },
    },
  ],
  flow: [
    "Recepção administrativa da solicitação — demonstração sem dados pessoais",
    "Validar unidade, vínculo funcional ativo e escopo da função — não executado no protótipo",
    "Confirmar autorização e finalidade profissional — gate fechado",
    "Acessar área clínica apenas após homologação — indisponível nesta demonstração",
    "Avaliação, plano, sessões, evolução e alta permanecem critérios candidatos; não registrar conteúdo clínico aqui",
  ],
  actions: [
    "Visualizar campos clínicos candidatos",
    "Revisar gate profissional",
    "Simular navegação sem salvar",
  ],
  notice:
    "Protótipo visual apenas, com exemplos sintéticos administrativos; não coleta nem persiste dados. A tabela separa status administrativo de status clínico e não contém conteúdo clínico. Acesso futuro exige profissional habilitado, vínculo funcional ativo, finalidade e autorização aprovados. Avaliação, plano, materiais, evolução, retenção e alta continuam candidatos pendentes de homologação profissional e institucional.",
};
