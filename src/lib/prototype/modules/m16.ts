import type { PrototypeModule } from "../types";

export const m16: PrototypeModule = {
  id: "M16",
  name: "Equipes externas",
  group: "Saúde e logística",
  description: "Área demonstrativa de equipes externas.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Equipes (demonstração)",
    "Atribuições (demonstração)",
    "Ocorrências (rascunho)",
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
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "teamName",
      label: "Nome da equipe (exemplo)",
      kind: "text",
      placeholder: "Equipe demonstrativa A",
      proposed: true,
    },
    {
      id: "unit",
      label: "Unidade (fictícia)",
      kind: "text",
      placeholder: "Unidade de exemplo",
      proposed: true,
    },
    {
      id: "activity",
      label: "Atividade externa (rascunho)",
      kind: "text",
      placeholder: "Descrição genérica da atividade",
      proposed: true,
    },
    {
      id: "period",
      label: "Período / escala",
      kind: "text",
      placeholder: "A definir após homologação",
      proposed: true,
    },
    {
      id: "occurrence",
      label: "Ocorrência (rascunho)",
      kind: "textarea",
      placeholder: "Campo demonstrativo; sem registro persistente",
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
      label: "Atividade (rascunho)",
    },
    {
      id: "period",
      label: "Período / escala",
    },
    {
      id: "status",
      label: "Validação institucional",
    },
  ],
  records: [
    {
      id: "M16-demo-1",
      values: {
        team: "Equipe demonstrativa A",
        activity: "Atividade externa de exemplo",
        period: "A definir",
        status: "Pendente",
      },
    },
    {
      id: "M16-demo-2",
      values: {
        team: "Equipe demonstrativa B",
        activity: "Atividade externa de exemplo",
        period: "A definir",
        status: "Pendente",
      },
    },
  ],
  flow: [
    "Visualizar equipe de exemplo",
    "Revisar atribuição proposta (regras pendentes)",
    "Consultar modelo de ocorrência (sem salvar)",
    "Homologação institucional pendente",
  ],
  actions: ["Visualizar exemplos", "Filtrar demonstração"],
  notice:
    "Protótipo visual somente leitura, com dados fictícios. Não registra pessoas, localização, escala ou ocorrências; não integra serviços nem define permissões. Campos, fluxos e regras aguardam homologação institucional.",
};
