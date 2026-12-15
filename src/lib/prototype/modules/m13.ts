import type { PrototypeModule } from "../types";

export const m13: PrototypeModule = {
  id: "M13",
  name: "Psicologia",
  group: "Saúde e logística",
  description:
    "Estrutura visual não operacional, pendente de homologação clínica e de privacidade.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "F04 Psicologia presencial — formulário bloqueado",
    "F06 Psicologia Home Care — formulário bloqueado",
    "Avaliação inicial — modelo pendente",
    "Plano e sessões — modelo pendente",
    "Evoluções e reavaliações — modelo pendente",
    "Encaminhamentos — acesso pendente",
    "Documentos e encerramento — acesso pendente",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Nenhum dado real é carregado",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Protótipo local no navegador",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Fluxos, papéis e protocolos clínicos não aprovados",
    },
    {
      label: "Formulários vinculados",
      value: "F04 / F06",
      note: "Somente referência visual; campos clínicos não habilitados",
    },
    {
      label: "Profissionais autorizados",
      value: "Não configurados",
      note: "Nenhuma atribuição profissional é feita neste protótipo",
    },
  ],
  fields: [],
  columns: [
    { id: "area", label: "Etapa do fluxo (demonstrativa)" },
    { id: "status", label: "Disponibilidade" },
    { id: "gate", label: "Condição para análise" },
  ],
  records: [
    {
      id: "M13-demo-intake",
      values: {
        area: "Cadastro F04/F06",
        status: "Bloqueado; sem dados pessoais ou clínicos",
        gate: "Homologar campos mínimos e finalidade",
      },
    },
    {
      id: "M13-demo-care-plan",
      values: {
        area: "Avaliação e plano de acompanhamento",
        status: "Modelo não aprovado",
        gate: "Revisão por profissionais habilitados e privacidade",
      },
    },
    {
      id: "M13-demo-documentation",
      values: {
        area: "Evoluções, documentos e encerramento",
        status: "Indisponível nesta demonstração",
        gate: "Definir acesso, autoria, retenção e auditoria",
      },
    },
  ],
  flow: [
    "Solicitar atendimento por F04 (Psicologia presencial) ou F06 (Psicologia Home Care); nenhum formulário coleta dados nesta prévia.",
    "Confirmar vínculo funcional ativo e autorização profissional antes de qualquer atribuição; esse controle ainda não está integrado.",
    "Validar finalidade, campos mínimos, sigilo, acesso por unidade e trilha de auditoria com a instituição.",
    "Homologar protocolos e modelos clínicos com profissionais habilitados; o protótipo não contém conteúdo clínico.",
    "Somente após aprovação técnica e institucional será possível implementar atendimento, documentos e acompanhamento em ambiente DEV.",
  ],
  actions: [
    "Visualizar estrutura do fluxo (sem dados)",
    "Revisar requisitos pendentes de homologação",
  ],
  notice:
    "Demonstração visual sem coleta ou exibição de dados pessoais e clínicos. Não existe prontuário, agenda, API, persistência, atribuição profissional ou permissão operacional. F04 e F06 são apenas referências aos formulários informados; campos, fluxos, acesso, retenção e auditoria precisam de homologação institucional e revisão por profissionais habilitados.",
};
