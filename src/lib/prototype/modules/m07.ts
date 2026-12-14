import type { PrototypeModule } from "../types";

export const m07: PrototypeModule = {
  id: "M07",
  name: "Solicitações e protocolos",
  group: "Operação social",
  description:
    "Prévia visual para acompanhar solicitações F01–F08 ligadas ao cadastro central.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Registros de exemplo",
    "Selecionar formulário F01–F08",
    "Fluxo demonstrativo",
  ],
  metrics: [
    {
      label: "Formulários recebidos",
      value: "8",
      note: "F01–F08; prévia sem coleta",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem envio, persistência ou API",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "formId",
      label: "Formulário",
      kind: "select",
      options: [
        "F01 — Falar com Santiago",
        "F02 — Falar com Márcia",
        "F03 — Currículo",
        "F04 — Psicologia presencial",
        "F05 — Fisioterapia presencial",
        "F06 — Psicologia Home Care",
        "F07 — Fisioterapia Home Care",
        "F08 — Equipamentos hospitalares",
      ],
      proposed: true,
    },
    {
      id: "beneficiaryReference",
      label: "Referência ao cadastro central (fictícia)",
      kind: "text",
      placeholder: "Exemplo: BENEFICIARIO-DEMO-01",
      proposed: true,
    },
    {
      id: "formFieldsPreview",
      label: "Campos conforme o formulário selecionado",
      kind: "textarea",
      placeholder:
        "Visualização de campos F01–F08. Não digite dados pessoais: a coleta está desativada.",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "protocol",
      label: "Protocolo de exemplo",
    },
    {
      id: "form",
      label: "Formulário",
    },
    {
      id: "beneficiary",
      label: "Cadastro central fictício",
    },
    {
      id: "status",
      label: "Situação demonstrativa",
    },
    {
      id: "updatedAt",
      label: "Atualização",
    },
  ],
  records: [
    {
      id: "M07-demo-1",
      values: {
        protocol: "PROTOCOLO-DEMO-001",
        form: "F01 — Falar com Santiago",
        beneficiary: "BENEFICIARIO-DEMO-01",
        status: "Exemplo — sem estado homologado",
        updatedAt: "—",
      },
    },
    {
      id: "M07-demo-2",
      values: {
        protocol: "PROTOCOLO-DEMO-002",
        form: "F08 — Equipamentos hospitalares",
        beneficiary: "BENEFICIARIO-DEMO-01",
        status: "Exemplo — sem estado homologado",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Localizar cadastro central (somente demonstração; busca desativada)",
    "Selecionar um formulário F01–F08",
    "Visualizar apenas os campos do formulário (sem coletar dados)",
    "Vincular a solicitação ao cadastro existente, sem duplicar identidade",
    "Protocolo e andamento permanecem candidatos até homologação",
  ],
  actions: [
    "Visualizar formulário F01–F08",
    "Consultar exemplos fictícios",
    "Criar solicitação (desativado)",
  ],
  notice:
    "Protótipo visual apenas: não coleta, envia nem persiste dados e não chama APIs. Use somente identificadores fictícios. Os campos recebidos da equipe estão representados como candidatos; dados sensíveis, protocolo oficial, estados e acesso institucional aguardam homologação.",
};
