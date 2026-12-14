import type { PrototypeModule } from "../types";

export const m08: PrototypeModule = {
  id: "M08",
  name: "Encaminhamentos",
  group: "Operação social",
  description:
    "Protótipo local para visualizar encaminhamentos internos, destinos externos e retornos vinculados a solicitações.",
  maturity: "candidate",
  screens: [
    "Fila demonstrativa",
    "Encaminhamentos por solicitação",
    "Aguardando retorno (exemplos)",
    "Histórico de eventos (somente leitura)",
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
      label: "Retornos pendentes — exemplo",
      value: "1",
      note: "Quantidade ilustrativa, sem dado operacional",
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
    { id: "protocol", label: "Protocolo demonstrativo" },
    { id: "internalDestination", label: "Setor de destino (exemplo)" },
    { id: "externalDestination", label: "Destino externo (exemplo)" },
    { id: "responsible", label: "Responsável (sintético)" },
    { id: "status", label: "Etapa demonstrativa" },
    { id: "dueDate", label: "Prazo (ilustrativo)" },
    { id: "authorization", label: "Autorização e envio" },
    { id: "audit", label: "Trilha de auditoria (exemplo)" },
    { id: "return", label: "Retorno / resultado" },
  ],
  records: [
    {
      id: "M08-demo-internal",
      values: {
        request: "Solicitação DEMO-01",
        protocol: "ENC-DEMO-001",
        internalDestination: "Setor fictício A",
        externalDestination: "—",
        responsible: "Agente fictício A",
        status: "Aguardando análise interna",
        dueDate: "Exemplo: 3 dias úteis; não é SLA aprovado",
        authorization: "Pendente; nenhuma notificação é enviada",
        audit: "Rascunho DEMO · autoria e horário não persistidos",
        return: "Aguardando retorno demonstrativo",
      },
    },
    {
      id: "M08-demo-external",
      values: {
        request: "Solicitação DEMO-02",
        protocol: "ENC-DEMO-002",
        internalDestination: "—",
        externalDestination: "Instituição fictícia B",
        responsible: "Agente fictício B",
        status: "Preparação para revisão",
        dueDate: "Sem prazo definido; aguarda homologação",
        authorization: "Revisão exigida; transmissão externa desativada",
        audit: "Preparação DEMO · sem evento real registrado",
        return: "Não recebido; nenhum envio foi realizado",
      },
    },
  ],
  flow: [
    "Localizar uma solicitação M07 existente e revisar seu protocolo e unidade de origem; não recadastrar a pessoa.",
    "Selecionar um destino interno ou externo. O destino e o escopo dos dados precisam de autorização antes de qualquer operação real.",
    "Indicar responsável funcional fictício e registrar a etapa como rascunho. Exemplo de prazo é só demonstrativo e não constitui SLA.",
    "Submeter para revisão autorizada. A autorização permanece pendente e bloqueia envio, notificação e compartilhamento externo.",
    "Após autorização institucional, o sistema deverá registrar separadamente autoria, horário, envio e confirmação de recebimento; nada disso é persistido neste protótipo.",
    "Acompanhar retorno e resultado em eventos distintos. Recebimento confirmado não significa serviço realizado nem solicitação concluída.",
    "Encerrar somente após regra de desfecho homologada; preservar histórico e não copiar conteúdo clínico ou dados pessoais para a trilha.",
  ],
  actions: [
    "Visualizar exemplos sintéticos",
    "Revisar fluxo candidato (sem gravação)",
  ],
  notice:
    "Protótipo exclusivamente visual: dados fictícios, sem formulário de entrada, API, envio ou persistência. Encaminhamentos, eventos, estados, prazos, compartilhamento externo e acesso continuam bloqueados até homologação institucional (D00-03, D00-09, D00-14 e D00-16). M04 registra origens recebidas; este módulo representa apenas encaminhamentos expedidos.",
};
