import type { PrototypeModule } from "../types";

export const m13: PrototypeModule = {
  id: "M13",
  name: "Psicologia",
  group: "Saúde e logística",
  description:
    "Estrutura visual não operacional, pendente de homologação clínica e de privacidade.",
  maturity: "proposed",
  screens: [
    "Visão geral — sem dados",
    "Avaliação inicial — estrutura pendente",
    "Plano de acompanhamento — estrutura pendente",
    "Sessões e comparecimento — estrutura pendente",
    "Evoluções e reavaliações — estrutura pendente",
    "Encaminhamentos — estrutura pendente",
    "Documentos — estrutura pendente",
    "Encerramento e alta — estrutura pendente",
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
  fields: [],
  columns: [],
  records: [],
  flow: [],
  actions: [],
  notice:
    "Protótipo visual não operacional. Nenhum dado clínico, prontuário, agenda, API, persistência ou permissão está disponível. A implementação requer homologação clínica e revisão de privacidade.",
};
