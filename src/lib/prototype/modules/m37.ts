import type { PrototypeModule } from "../types";

export const m37: PrototypeModule = {
  id: "M37",
  name: "Equipamentos hospitalares e assistivos",
  group: "Propostas SIGS 2.2",
  description:
    "Demonstração separa a solicitação F08 recebida pela equipe do inventário candidato. Não movimenta equipamentos.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "F08 — solicitação recebida",
    "Solicitações fictícias",
    "Inventário candidato",
    "Devolução e manutenção — proposta",
    "Homologação e bloqueios",
  ],
  metrics: [
    {
      label: "F08 — campos recebidos",
      value: "6",
      note: "Data, indicação, nome, endereço, telefone e equipamento solicitado",
    },
    {
      label: "Solicitações reais",
      value: "0",
      note: "Os cartões e itens nesta tela são exemplos fictícios",
    },
    {
      label: "Inventário e movimentações",
      value: "Bloqueados",
      note: "Proposta M37; depende de homologação institucional",
    },
  ],
  fields: [
    {
      id: "registrationDate",
      label: "F08 — Data do cadastro (automática)",
      kind: "date",
      placeholder: "Campo recebido; geração automática ainda não integrada",
    },
    {
      id: "referral",
      label: "F08 — Indicação",
      kind: "text",
      placeholder: "Campo recebido; use somente exemplo fictício",
    },
    {
      id: "fullName",
      label: "F08 — Nome (cadastro central)",
      kind: "text",
      placeholder: "Reutilização do CRM prevista; use nome fictício",
    },
    {
      id: "address",
      label: "F08 — Endereço (cadastro central)",
      kind: "text",
      placeholder: "Reutilização do CRM prevista; use endereço fictício",
    },
    {
      id: "phone",
      label: "F08 — Telefone (cadastro central)",
      kind: "text",
      placeholder: "Reutilização do CRM prevista; use número fictício",
    },
    {
      id: "equipmentRequested",
      label: "F08 — Equipamento solicitado",
      kind: "select",
      options: [
        "Cadeira de rodas — exemplo fictício",
        "Muletas — exemplo fictício",
        "Andador — exemplo fictício",
        "Cama hospitalar — exemplo fictício",
        "Cadeira de banho — exemplo fictício",
        "Colchão hospitalar — exemplo fictício",
      ],
      placeholder: "Selecione um item apenas para visualizar o protótipo",
    },
  ],
  columns: [
    { id: "record", label: "Registro demonstrativo" },
    { id: "item", label: "Equipamento (fictício)" },
    { id: "status", label: "Situação" },
    { id: "nextStep", label: "Próxima etapa" },
  ],
  records: [
    {
      id: "M37-demo-request-1",
      values: {
        record: "F08 de exemplo — sem pessoa identificada",
        item: "Cadeira de rodas (item fictício)",
        status: "Solicitação demonstrativa; análise pendente",
        nextStep: "Validar critérios e alçada após homologação",
      },
    },
    {
      id: "M37-demo-request-2",
      values: {
        record: "F08 de exemplo — sem pessoa identificada",
        item: "Andador (item fictício)",
        status: "Solicitação demonstrativa; disponibilidade desconhecida",
        nextStep: "Consultar inventário real somente quando aprovado",
      },
    },
    {
      id: "M37-demo-asset-1",
      values: {
        record: "Ativo patrimonial candidato",
        item: "Cama hospitalar (exemplo; não inventariado)",
        status: "Estado e disponibilidade não definidos",
        nextStep: "Código, conservação e origem aguardam D00-28",
      },
    },
  ],
  flow: [
    "Recepção consulta o cadastro central antes de abrir F08; nome, endereço e telefone deverão ser reaproveitados do CRM quando essa integração for implementada.",
    "F08 recebido: data do cadastro, indicação, nome, endereço, telefone e equipamento solicitado. A data deverá ser automática; nesta demonstração nada é enviado ou gravado.",
    "Análise da solicitação e critérios de prioridade ainda dependem de decisão institucional; nenhum benefício ou equipamento é concedido automaticamente.",
    "O inventário individual, código patrimonial, condição, origem e disponibilidade são controles candidatos de M37, separados do formulário F08.",
    "Reserva, entrega, doação, empréstimo, devolução, higienização, manutenção e baixa são propostas; nenhuma transição está disponível neste protótipo.",
    "Antes de uso real: homologar D00-28, campos, estados, papéis, auditoria, retenção, integração com cadastro central e critérios de aceite.",
  ],
  actions: [
    "Pré-visualizar F08 com dados fictícios",
    "Revisar campos candidatos do inventário",
    "Consultar critérios pendentes de homologação",
  ],
  notice:
    "M37 é proposta do SIGS 2.2; F08 contém apenas os campos recebidos da equipe. Use somente dados fictícios. A demonstração não consulta disponibilidade, não identifica equipamentos reais e não executa reserva, entrega, empréstimo, devolução ou manutenção. Sem API, banco ou persistência.",
};
