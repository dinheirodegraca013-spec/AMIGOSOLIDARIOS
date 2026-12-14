import type { PrototypeModule } from "../types";

export const m12: PrototypeModule = {
  id: "M12",
  name: "Medicina e enfermagem",
  group: "Saúde e logística",
  description:
    "Protótipo visual do escopo candidato de medicina e enfermagem; não registra atendimentos.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Escopo candidato",
    "Gate profissional",
    "Homologação",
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
  records: [],
  flow: [
    "Homologar protocolo institucional e campos mínimos",
    "Confirmar habilitação e vínculo profissional",
    "Definir permissões explícitas e escopo da unidade",
    "Manter acesso bloqueado até validação e autorização",
  ],
  actions: ["Revisar campos candidatos", "Consultar gate profissional"],
  notice:
    "Protótipo visual somente. Medicina e enfermagem permanecem segregadas; sem API, persistência, prontuário, notas clínicas, diagnóstico, sinais vitais, prescrição, exames ou conduta. Campos e capacidades são candidatos, sujeitos à homologação institucional e profissional. Nenhuma permissão está concedida.",
};
