import type { PrototypeModule } from "../types";

export const m12: PrototypeModule = {
  id: "M12",
  name: "Medicina e enfermagem",
  group: "Saúde e logística",
  description:
    "Prévia dos espaços de medicina e enfermagem. Cada área tem gate próprio; nenhum atendimento ou dado clínico é registrado.",
  maturity: "candidate",
  screens: [
    "Visão geral demonstrativa",
    "Medicina — gate fechado",
    "Enfermagem — gate fechado",
    "Requisitos para homologação",
  ],
  metrics: [
    {
      label: "Operação clínica",
      value: "Bloqueada",
      note: "Sem API ou persistência; nenhum dado clínico é carregado",
    },
    {
      label: "Profissional habilitado",
      value: "Não configurado",
      note: "Exige vínculo e habilitação vigente confirmados",
    },
    {
      label: "Protocolo institucional",
      value: "Pendente",
      note: "Campos, autoria, retenção e fluxos dependem de homologação",
    },
  ],
  fields: [
    {
      id: "professionalArea",
      label: "Área profissional",
      kind: "select",
      options: ["Medicina", "Enfermagem"],
      proposed: true,
    },
    {
      id: "beneficiaryReference",
      label: "Referência interna do beneficiário",
      kind: "text",
      placeholder: "Campo candidato; não preencher com dados reais",
      proposed: true,
    },
    {
      id: "professionalAssignment",
      label: "Vínculo do profissional habilitado",
      kind: "text",
      placeholder: "Critério de vínculo a homologar",
      proposed: true,
    },
  ],
  columns: [
    { id: "area", label: "Área profissional" },
    { id: "gate", label: "Gate de acesso" },
    { id: "status", label: "Situação do protótipo" },
  ],
  records: [
    {
      id: "M12-demo-medicina",
      values: {
        area: "Medicina — exemplo demonstrativo",
        gate: "Habilitação, vínculo e permissão não verificados",
        status: "Bloqueado; sem prontuário",
      },
    },
    {
      id: "M12-demo-enfermagem",
      values: {
        area: "Enfermagem — exemplo demonstrativo",
        gate: "Habilitação, vínculo e permissão não verificados",
        status: "Bloqueado; sem prontuário",
      },
    },
  ],
  flow: [
    "Definir e homologar separadamente o escopo de medicina e enfermagem",
    "Homologar protocolo e campos mínimos com responsáveis profissionais",
    "Confirmar habilitação vigente e vínculo funcional ativo do profissional",
    "Aprovar permissões explícitas e escopo da unidade; não herdar acesso automaticamente",
    "Validar segregação clínica, auditoria, retenção e acesso entre unidades",
    "Manter atendimentos, prontuários e acesso bloqueados até homologação e autorização",
  ],
  actions: [
    "Revisar campos candidatos",
    "Consultar gate de medicina",
    "Consultar gate de enfermagem",
    "Revisar requisitos de homologação",
  ],
  notice:
    "Protótipo visual somente. Medicina e enfermagem permanecem segregadas; sem API, persistência, prontuário, notas clínicas, diagnóstico, sinais vitais, prescrição, exames ou conduta. Campos e capacidades são candidatos, sujeitos à homologação institucional e profissional. Nenhuma permissão está concedida.",
};
