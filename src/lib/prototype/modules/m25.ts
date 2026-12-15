import type { PrototypeModule } from "../types";

export const m25: PrototypeModule = {
  id: "M25",
  name: "Recursos humanos",
  group: "Programas e recursos",
  description:
    "Protótipo visual para revisar a separação entre ficha funcional, conta de acesso e jornada.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Equipe sintética",
    "Vínculos funcionais — proposta",
    "Jornada e ausências — proposta",
    "Homologação e bloqueios",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Somente exemplos sintéticos",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API, persistência ou permissões operacionais",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "D00-21 e regras funcionais ainda não aprovadas",
    },
    {
      label: "Acesso ao sistema",
      value: "Separado",
      note: "Contas e permissões são administradas no M01",
    },
  ],
  fields: [
    {
      id: "recordType",
      label: "Tipo de registro (proposta)",
      kind: "select",
      options: ["Ficha funcional", "Escala ou jornada", "Ausência"],
      proposed: true,
    },
    {
      id: "unitReference",
      label: "Unidade de referência (proposta)",
      kind: "text",
      placeholder: "Definir na homologação",
      proposed: true,
    },
    {
      id: "functionalTitle",
      label: "Função institucional (proposta)",
      kind: "text",
      placeholder: "Título funcional; não define papel nem acesso ao sistema",
      proposed: true,
    },
    {
      id: "employmentRelationship",
      label: "Tipo de vínculo (proposta)",
      kind: "select",
      options: ["A definir na homologação"],
      proposed: true,
    },
    {
      id: "functionalStatus",
      label: "Situação funcional (proposta)",
      kind: "select",
      options: ["A definir"],
      proposed: true,
    },
    {
      id: "period",
      label: "Período ou evento de jornada (proposta)",
      kind: "text",
      placeholder: "Sem escala ou jornada real; regras dependem de aprovação",
      proposed: true,
    },
    {
      id: "functionalStartDate",
      label: "Início do vínculo (proposta)",
      kind: "date",
      placeholder: "Campo e retenção dependem de homologação",
      proposed: true,
    },
    {
      id: "functionalEndDate",
      label: "Fim do vínculo (proposta)",
      kind: "date",
      placeholder: "Campo e efeitos dependem de homologação",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "title",
      label: "Registro demonstrativo",
    },
    {
      id: "scope",
      label: "Categoria",
    },
    {
      id: "status",
      label: "Situação",
    },
    {
      id: "updatedAt",
      label: "Atualização",
    },
  ],
  records: [
    {
      id: "M25-demo-1",
      values: {
        title: "Pessoa de demonstração A",
        scope: "Ficha funcional proposta",
        status: "Exemplo sintético — sem vínculo real",
        updatedAt: "—",
      },
    },
    {
      id: "M25-demo-2",
      values: {
        title: "Pessoa de demonstração B",
        scope: "Jornada proposta",
        status: "Sem escala ou horário real",
        updatedAt: "—",
      },
    },
    {
      id: "M25-demo-3",
      values: {
        title: "Vínculo institucional de demonstração",
        scope: "Unidade e função (candidatas)",
        status: "Aguardando definição institucional",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Revisar a ficha funcional sintética e confirmar quais campos e documentos são necessários à finalidade de RH.",
    "Definir unidade, função institucional e tipo de vínculo; esses dados não atribuem papel ou permissão no SIGS.",
    "Homologar regras de início, alteração e encerramento do vínculo, com autoria, histórico e retenção definidos.",
    "Definir escalas, jornada, ausências e aprovações institucionais antes de qualquer registro operacional.",
    "Contas, papéis, MFA, sessões e permissões são tratados no M01 por fluxo próprio; RH não concede acesso automaticamente.",
    "A demonstração não coleta motivo clínico, diagnóstico, atestado, salário, documento pessoal ou dado de beneficiário.",
    "Nenhum afastamento ou encerramento funcional revoga credenciais por si só; efeitos em acesso dependem de ação autorizada no M01.",
  ],
  actions: ["Visualizar proposta", "Simular registro sintético"],
  notice:
    "Protótipo visual sem API, armazenamento ou cadastro de funcionários. D00-21 está pendente; campos, perfis de RH, vínculos, jornada, ausências, aprovações, documentos, retenção e efeitos de desligamento permanecem candidatos. Nenhuma ação salva dados, altera vínculo ou concede acesso.",
};
