import type { PrototypeModule } from "../types";

const candidateFlag = { candidate: true as const, proposed: true as const };

export const m01: PrototypeModule = {
  id: "M01",
  name: "Fundação, autenticação e segurança",
  group: "Fundação e cadastros",
  description:
    "Demonstração local da fundação institucional, contas internas, vínculos explícitos, autenticação e auditoria técnica. Capacidades operacionais ainda dependem de homologação.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Instituição e unidades (candidato)",
    "Setores e vínculos (candidato)",
    "Contas internas (candidato)",
    "Papéis explícitos (candidato)",
    "MFA e sessões (candidato)",
    "Auditoria de acessos (candidato)",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Somente conteúdo demonstrativo; nenhuma informação real é carregada",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Protótipo visual sem API, persistência ou conexão com Auth",
    },
    {
      label: "Acesso de negócio",
      value: "Fechado",
      note: "Policies e grants de acesso institucional permanecem fechados",
    },
    {
      label: "MFA e sessão",
      value: "Pendente",
      note: "Políticas e homologação institucional ainda necessárias",
    },
    {
      label: "Homologação M01",
      value: "Pendente",
      note: "Este protótipo não habilita contas, papéis ou permissões",
    },
  ],
  fields: [
    {
      ...candidateFlag,
      id: "institutionName",
      label: "Nome da instituição",
      kind: "text",
      placeholder: "Demonstração — não informar dados reais",
    },
    {
      ...candidateFlag,
      id: "unitName",
      label: "Nome da unidade",
      kind: "text",
      placeholder: "Demonstração — não informar dados reais",
    },
    {
      ...candidateFlag,
      id: "unitCode",
      label: "Código da unidade",
      kind: "text",
      placeholder: "Opcional no modelo candidato",
    },
    {
      ...candidateFlag,
      id: "unitStatus",
      label: "Estado da unidade",
      kind: "select",
      options: ["Ativa", "Inativa"],
    },
    {
      ...candidateFlag,
      id: "departmentName",
      label: "Nome do setor",
      kind: "text",
      placeholder: "Demonstração — sem catálogo operacional",
    },
    {
      ...candidateFlag,
      id: "accountIdentifier",
      label: "Identificador da conta interna",
      kind: "text",
      placeholder: "Não inserir email, senha ou dado real",
    },
    {
      ...candidateFlag,
      id: "functionalLinkReference",
      label: "Referência do vínculo funcional",
      kind: "text",
      placeholder: "Referência mínima; não duplicar ficha de RH",
    },
    {
      ...candidateFlag,
      id: "accountStatus",
      label: "Estado da conta",
      kind: "select",
      options: ["Ativa", "Inativa"],
    },
    {
      ...candidateFlag,
      id: "explicitRole",
      label: "Papel RBAC explícito",
      kind: "text",
      placeholder: "Atribuição bloqueada até homologação",
    },
    {
      ...candidateFlag,
      id: "unitAssignment",
      label: "Vínculo de unidade",
      kind: "text",
      placeholder: "Sem herança automática de acesso",
    },
    {
      ...candidateFlag,
      id: "departmentAssignment",
      label: "Vínculo de setor",
      kind: "text",
      placeholder: "Escopo explícito; não concede permissões",
    },
    {
      ...candidateFlag,
      id: "mfaSessionPolicy",
      label: "Política de MFA e sessão",
      kind: "text",
      placeholder: "Definição e alçada aguardam homologação",
    },
  ],
  columns: [
    { id: "title", label: "Registro demonstrativo" },
    { id: "scope", label: "Escopo" },
    { id: "status", label: "Situação" },
    { id: "updatedAt", label: "Atualização" },
  ],
  records: [
    {
      id: "M01-demo-1",
      values: {
        title: "Conta interna de demonstração",
        scope: "Sem unidade ou setor vinculado",
        status: "Não atribuída",
        updatedAt: "—",
      },
    },
    {
      id: "M01-demo-2",
      values: {
        title: "Papel de demonstração",
        scope: "Permissões explícitas; sem herança",
        status: "Não homologado",
        updatedAt: "—",
      },
    },
    {
      id: "M01-demo-3",
      values: {
        title: "Sessão de demonstração",
        scope: "MFA e recuperação",
        status: "Sem integração",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Login individual (demonstração; sem credenciais reais)",
    "Validar estado da conta e sessão conforme política homologada (candidato)",
    "Aplicar somente papel e escopo explicitamente autorizados (candidato)",
    "Registrar evento técnico mínimo de acesso (candidato)",
    "Negar por padrão quando a sessão ou autorização não puder ser confirmada",
  ],
  actions: [
    "Visualizar estrutura demonstrativa",
    "Simular fluxo sem salvar",
    "Consultar capacidades candidatas",
  ],
  notice:
    "Protótipo visual com dados fictícios. Não coleta nem salva dados, não cria contas, unidades, setores, papéis ou sessões, não chama APIs e não concede acesso. Campos e capacidades candidatos permanecem bloqueados até aprovação institucional; papéis não herdam permissões automaticamente.",
};
