import type { PrototypeModule } from "../types";

export const m08: PrototypeModule = {
  id: "M08",
  name: "Encaminhamentos",
  group: "Operação social",
  description:
    "Protótipo local para visualizar encaminhamentos internos, destinos externos e retornos vinculados a solicitações.",
  maturity: "candidate",
  screens: [
    "Visão geral demonstrativa",
    "Encaminhamentos por solicitação",
    "Detalhe e histórico demonstrativo",
    "Preparação de encaminhamento (sem envio)",
  ],
  metrics: [
    {
      label: "Registros persistidos",
      value: "0",
      note: "Nenhum encaminhamento real é criado",
    },
    {
      label: "Compartilhamento externo",
      value: "Desativado",
      note: "Destino fictício; nenhum dado é transmitido",
    },
    {
      label: "Estados e prazos",
      value: "Candidatos",
      note: "Aguardam homologação institucional",
    },
    {
      label: "Integração com M07",
      value: "Candidata",
      note: "Vínculo demonstrativo; sem API ou persistência",
    },
  ],
  // Keep free-text and personal-data inputs out of this visual-only prototype.
  fields: [],
  columns: [
    { id: "request", label: "Solicitação sintética (M07)" },
    { id: "internalDestination", label: "Setor de destino (exemplo)" },
    { id: "externalDestination", label: "Destino externo (exemplo)" },
    { id: "responsible", label: "Responsável (sintético)" },
    { id: "sent", label: "Envio" },
    { id: "return", label: "Retorno" },
  ],
  records: [
    {
      id: "M08-demo-internal",
      values: {
        request: "Solicitação DEMO-01",
        internalDestination: "Setor fictício A",
        externalDestination: "—",
        responsible: "Funcionário DEMO-01",
        sent: "Sem envio real",
        return: "Sem retorno real",
      },
    },
    {
      id: "M08-demo-external",
      values: {
        request: "Solicitação DEMO-02",
        internalDestination: "—",
        externalDestination: "Instituição fictícia B",
        responsible: "Não atribuído no protótipo",
        sent: "Transmissão desativada",
        return: "Não homologado",
      },
    },
  ],
  flow: [
    "Vincular o encaminhamento à solicitação de origem, sem duplicar dados cadastrais.",
    "Distinguir setor/unidade interna de instituição externa; destinatários e alçadas aguardam aprovação.",
    "Registrar envio e recebimentos como eventos separados; a transmissão externa permanece desativada.",
    "Exibir retorno e desfecho sem tratar confirmação de recebimento como prova de atendimento realizado.",
    "Preservar autoria e instante sem copiar conteúdo clínico ou dados pessoais para a trilha.",
  ],
  actions: [
    "Visualizar exemplos sintéticos",
    "Revisar fluxo candidato (sem gravação)",
  ],
  notice:
    "Protótipo exclusivamente visual: dados fictícios, sem formulário de entrada, API, envio ou persistência. Encaminhamentos, eventos, estados, prazos, compartilhamento externo e acesso continuam bloqueados até homologação institucional (D00-03, D00-09, D00-14 e D00-16). M04 registra origens recebidas; este módulo representa apenas encaminhamentos expedidos.",
};
