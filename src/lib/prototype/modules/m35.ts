import type { PrototypeModule } from "../types";

export const m35: PrototypeModule = {
  id: "M35",
  name: "Inteligência artificial gerencial",
  group: "Administração e inteligência",
  description:
    "Área demonstrativa para revisar governança de análises gerenciais assistidas. Nenhuma IA está conectada ou executando processamento.",
  maturity: "base",
  screens: [
    "Visão geral — desativada",
    "Fontes e finalidade — pendentes",
    "Revisão humana — fluxo proposto",
    "Riscos e homologação — pendentes",
  ],
  metrics: [
    {
      label: "IA conectada",
      value: "Não",
      note: "Nenhum modelo ou provedor está integrado",
    },
    {
      label: "Fontes autorizadas",
      value: "0",
      note: "Nenhuma fonte institucional configurada",
    },
    {
      label: "Processamentos executados",
      value: "Nenhum",
      note: "Esta demonstração não envia prompts nem dados",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [],
  columns: [
    {
      id: "control",
      label: "Controle de governança",
    },
    {
      id: "decision",
      label: "Decisão / status",
    },
    {
      id: "safeguard",
      label: "Salvaguarda demonstrativa",
    },
  ],
  records: [
    {
      id: "M35-demo-fontes",
      values: {
        control: "Fontes de dados institucionais",
        decision: "Nenhuma autorizada ou conectada",
        safeguard: "Não há acesso a banco, arquivos ou prontuários",
      },
    },
    {
      id: "M35-demo-saidas",
      values: {
        control: "Geração de análises e relatórios",
        decision: "Desativada",
        safeguard: "Nenhum prompt ou resultado é gerado ou armazenado",
      },
    },
    {
      id: "M35-demo-review",
      values: {
        control: "Revisão humana de eventual saída",
        decision: "Fluxo proposto — não operacional",
        safeguard: "A pessoa revisora não pode delegar decisão à IA",
      },
    },
    {
      id: "M35-demo-prohibited",
      values: {
        control: "Decisões sobre elegibilidade, benefícios ou prioridade",
        decision: "Proibidas nesta demonstração",
        safeguard: "Não usar perfilamento nem dados para finalidade eleitoral",
      },
    },
  ],
  flow: [
    "Definir finalidade institucional específica, base legal, necessidade e responsável; nenhum dado está disponível neste protótipo.",
    "Inventariar e aprovar cada fonte e campo permitido. Prontuários, dados clínicos e arquivos pessoais não estão conectados.",
    "Validar segurança, privacidade, retenção, minimização, viés e risco de reidentificação antes de qualquer piloto.",
    "Se institucionalmente aprovado no futuro, exigir revisão humana documentada e permitir contestação; a ferramenta não decide atendimento, elegibilidade, benefício ou prioridade.",
    "Homologar por responsáveis autorizados e registrar controles, auditoria e procedimento de interrupção antes de habilitar qualquer processamento.",
  ],
  actions: [
    "Gerar análise (desativado)",
    "Conectar fonte (desativado)",
    "Revisar salvaguardas pendentes",
  ],
  notice:
    "Protótipo visual exclusivamente sintético. Não há modelo, provedor, fonte de dados, API, prompt, resultado ou persistência. Nunca insira dados reais. A eventual implementação depende de finalidade, fontes, dados permitidos, base legal, retenção, revisão de privacidade e segurança, homologação institucional e revisão humana. IA não pode decidir elegibilidade, acesso a serviços, benefícios, prioridade ou encaminhamento; é vedado uso eleitoral dos dados assistenciais.",
};
