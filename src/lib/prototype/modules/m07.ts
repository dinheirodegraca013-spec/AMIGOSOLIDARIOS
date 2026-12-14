import type { PrototypeModule } from "../types";

export const m07: PrototypeModule = {
  id: "M07",
  name: "Solicitações e protocolos",
  group: "Operação social",
  description:
    "Prévia visual para acompanhar solicitações F01–F08 ligadas ao cadastro central.",
  maturity: "candidate",
  screens: [
    "Visão geral demonstrativa",
    "Solicitações fictícias",
    "Nova solicitação — prévia",
    "Estados candidatos",
  ],
  metrics: [
    {
      label: "Formulários recebidos da equipe",
      value: "8 prévias",
      note: "F01–F08; sem coleta operacional",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem envio, persistência ou API",
    },
    {
      label: "Estados e protocolo oficial",
      value: "Candidatos",
      note: "Formato, transições e alçadas aguardam homologação",
    },
  ],
  fields: [
    {
      id: "formId",
      label: "Serviço / formulário recebido",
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
    },
    {
      id: "beneficiaryReference",
      label: "Referência do cadastro central (somente fictícia)",
      kind: "text",
      placeholder: "Exemplo: BENEFICIARIO-DEMO-01",
      proposed: true,
    },
    {
      id: "requestSubject",
      label: "Assunto administrativo — proposta",
      kind: "text",
      placeholder: "Exemplo fictício; não informe dados pessoais ou clínicos",
      proposed: true,
    },
    {
      id: "requestSummary",
      label: "Resumo administrativo — proposta",
      kind: "textarea",
      placeholder:
        "Campo candidato. Não inclua informações reais, clínicas ou identificáveis.",
      proposed: true,
    },
    {
      id: "requestOrigin",
      label: "Origem desta solicitação — proposta",
      kind: "select",
      options: [
        "Presencial (exemplo)",
        "Telefone (exemplo)",
        "Encaminhamento (exemplo)",
      ],
      proposed: true,
    },
    {
      id: "assignedUnit",
      label: "Unidade responsável — proposta",
      kind: "text",
      placeholder: "Unidade fictícia; vínculo e alçada aguardam homologação",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "protocol",
      label: "Protocolo demonstrativo",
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
      label: "Estado (candidato)",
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
        protocol: "DEMO-M07-0001",
        form: "F01 — Falar com Santiago",
        beneficiary: "BENEFICIARIO-DEMO-01",
        status: "Recebida (estado candidato)",
        updatedAt: "14/12/2026 — horário ilustrativo",
      },
    },
    {
      id: "M07-demo-2",
      values: {
        protocol: "DEMO-M07-0002",
        form: "F08 — Equipamentos hospitalares",
        beneficiary: "BENEFICIARIO-DEMO-01",
        status: "Aguardando triagem (estado candidato)",
        updatedAt: "14/12/2026 — horário ilustrativo",
      },
    },
    {
      id: "M07-demo-3",
      values: {
        protocol: "DEMO-M07-0003",
        form: "F03 — Currículo",
        beneficiary: "BENEFICIARIO-DEMO-02",
        status: "Encaminhada (estado candidato)",
        updatedAt: "14/12/2026 — horário ilustrativo",
      },
    },
  ],
  flow: [
    "Pesquisar a pessoa no cadastro central antes de iniciar; esta busca permanece desativada na demonstração.",
    "Selecionar um dos formulários F01–F08 recebidos da equipe; campos identificadores e clínicos não são coletados aqui.",
    "Reaproveitar o cadastro central por referência fictícia, sem criar cadastro independente por serviço.",
    "Gerar protocolo legível no backend é requisito; o formato DEMO-M07 mostrado não é protocolo oficial.",
    "Registrar origem da solicitação separadamente da origem cadastral; a regra ainda aguarda homologação.",
    "Estados candidatos para avaliação: recebida, aguardando triagem, em atendimento, encaminhada, aguardando retorno e concluída.",
    "Cada transição deve preservar autoria e horário no sistema real; nenhuma transição ocorre neste protótipo.",
    "Acesso a dados clínicos requer autorização profissional específica; esta tela não exibe prontuários nem conteúdo clínico.",
    "Definir campos obrigatórios, cancelamento, desistência, prazos e alçadas antes de habilitar a operação.",
  ],
  actions: [
    "Pré-visualizar formulário recebido",
    "Pesquisar exemplos fictícios",
    "Criar rascunho demonstrativo em memória",
  ],
  notice:
    "Protótipo visual apenas: não coleta, envia nem persiste dados e não chama APIs. F01–F08 são formulários recebidos da equipe; campos administrativos adicionais, origem estruturada, estados, protocolo oficial, prazos e alçadas são candidatos e aguardam homologação. Não inclua PII ou conteúdo clínico. Dados sensíveis e acesso institucional permanecem bloqueados.",
};
