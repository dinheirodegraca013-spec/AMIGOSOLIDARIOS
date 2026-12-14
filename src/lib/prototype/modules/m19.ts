import type { PrototypeModule } from "../types";

export const m19: PrototypeModule = {
  id: "M19",
  name: "Assistência e núcleos familiares",
  group: "Programas e recursos",
  description:
    "Protótipo visual do fluxo assistencial, sem cadastro ou decisão real.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Acompanhamento demonstrativo",
    "Nova simulação",
    "Fluxo candidato",
  ],
  metrics: [
    {
      label: "Dados pessoais",
      value: "0",
      note: "Não há pessoas ou famílias cadastradas",
    },
    {
      label: "Decisões automáticas",
      value: "0",
      note: "Elegibilidade e concessão não são calculadas",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Finalidade, campos e salvaguardas aguardam aprovação",
    },
  ],
  fields: [],
  columns: [
    {
      id: "service",
      label: "Etapa demonstrativa",
    },
    {
      id: "status",
      label: "Situação",
    },
    {
      id: "updatedAt",
      label: "Registro",
    },
  ],
  records: [
    {
      id: "M19-demo-1",
      values: {
        service: "Solicitação fictícia",
        status: "Revisão humana",
        updatedAt: "—",
      },
    },
    {
      id: "M19-demo-2",
      values: {
        service: "Acompanhamento fictício",
        status: "Critérios pendentes",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Simulação sem identificação pessoal",
    "Revisão humana conforme regras aprovadas",
    "Registro de decisão e autoria após homologação",
  ],
  actions: ["Nova simulação", "Filtrar etapas"],
  notice:
    "Protótipo candidato: não coleta nem persiste dados, não avalia elegibilidade e não concede benefícios. Finalidade, campos mínimos, salvaguardas para menores, acesso por caso e revisão humana aguardam homologação institucional.",
};
