import type { PrototypeModule } from "../types";

export const m15: PrototypeModule = {
  id: "M15",
  name: "Home Care",
  group: "Saúde e logística",
  description:
    "Protótipo visual do fluxo domiciliar. Não consulta beneficiários nem registra operações.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Solicitação domiciliar",
    "Plano operacional",
    "Agenda e designação",
    "Deslocamento e chegada",
    "Ocorrências e fechamento logístico",
  ],
  metrics: [
    {
      label: "Visitas no exemplo",
      value: "2",
      note: "Registros inteiramente fictícios; não representam agenda real",
    },
    {
      label: "Dados reais",
      value: "0",
      note: "Nenhum beneficiário ou endereço é carregado",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API, persistência ou geolocalização",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Fluxos e acessos institucionais não liberados",
    },
  ],
  fields: [
    {
      id: "service",
      label: "Serviço domiciliar (simulação)",
      kind: "select",
      options: ["Psicologia Home Care", "Fisioterapia Home Care"],
      placeholder: "Selecione um exemplo",
    },
  ],
  columns: [
    { id: "request", label: "Solicitação demonstrativa" },
    { id: "location", label: "Localização fictícia" },
    { id: "status", label: "Situação logística" },
  ],
  records: [
    {
      id: "M15-demo-01",
      values: {
        request: "HC-DEMO-01 · Fisioterapia domiciliar",
        location: "Região fictícia A · endereço não exibido",
        status: "Aguardando designação profissional",
      },
    },
    {
      id: "M15-demo-02",
      values: {
        request: "HC-DEMO-02 · Psicologia domiciliar",
        location: "Região fictícia B · endereço não exibido",
        status: "Rota não criada · critérios pendentes",
      },
    },
  ],
  flow: [
    "Solicitação domiciliar — critérios de entrada aguardam homologação.",
    "Avaliação profissional — necessidade e responsável aguardam definição.",
    "Agenda e designação — dependem da disponibilidade e das regras de M16.",
    "Deslocamento e chegada — somente eventos autorizados; sem rastreamento contínuo.",
    "Ocorrência e fechamento logístico — não representam conclusão clínica ou alta.",
    "Registro clínico — separado e restrito aos módulos profissionais M13/M14.",
  ],
  actions: [
    "Pré-visualizar fila domiciliar fictícia",
    "Revisar disponibilidade sem atribuir profissional",
    "Consultar gates de autorização e segurança",
  ],
  notice:
    "Protótipo não operacional com dados fictícios. Não contém nomes, endereços ou coordenadas reais; não envia nem armazena dados. Situações, transições, autorização de visita, acesso temporário ao endereço, exceções, retenção e tratamento de ocorrências dependem de homologação institucional. O fechamento em M15 é apenas logístico e não confirma atendimento clínico.",
};
