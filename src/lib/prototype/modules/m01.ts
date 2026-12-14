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
      label: "Perfil institucional para revisão (sem concessão)",
      kind: "select",
      options: [
        "SUPER_ADMIN",
        "DIRETOR / VEREADOR",
        "GERENTE",
        "MÉDICO",
        "ENFERMAGEM",
        "RECEPÇÃO",
        "OUTRO — definir em homologação",
      ],
    },
    {
      ...candidateFlag,
      id: "unitAssignment",
      label: "Vínculo de unidade",
      kind: "select",
      options: [
        "Sem vínculo demonstrativo",
        "Unidade fictícia A",
        "Unidade fictícia B",
      ],
    },
    {
      ...candidateFlag,
      id: "departmentAssignment",
      label: "Vínculo de setor",
      kind: "select",
      options: [
        "Sem vínculo demonstrativo",
        "Setor fictício — Recepção",
        "Setor fictício — Atendimento",
      ],
    },
    {
      ...candidateFlag,
      id: "mfaSessionPolicy",
      label: "Política de MFA e sessão",
      kind: "select",
      options: [
        "Não configurada — demonstração",
        "MFA obrigatório — proposta pendente",
        "Sessão expirada — exemplo de negação",
      ],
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
    {
      id: "M01-demo-4",
      values: {
        title: "Unidade fictícia A",
        scope: "Instituição demonstrativa",
        status: "Ativa — exemplo, sem cadastro",
        updatedAt: "—",
      },
    },
    {
      id: "M01-demo-5",
      values: {
        title: "Setor fictício — Recepção",
        scope: "Unidade fictícia A",
        status: "Vínculo demonstrativo; acesso não concedido",
        updatedAt: "—",
      },
    },
    {
      id: "M01-demo-6",
      values: {
        title: "Perfil DIRETOR / VEREADOR",
        scope: "Capacidades explícitas e independentes",
        status: "Matriz e alçada aguardam homologação",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Revisar a instituição e cadastrar unidades com nome obrigatório, código opcional único e estado ativa/inativa (proposta M01)",
    "Vincular contas internas a unidades e setores com início, fim e autoria; inativação encerra vínculos, reativação exige vínculo novo (proposta local/DEV)",
    "Selecionar um perfil institucional — SUPER_ADMIN, DIRETOR / VEREADOR, GERENTE, MÉDICO ou ENFERMAGEM — sem herança automática de permissões",
    "Definir capacidades explícitas por recurso, ação e escopo; acesso clínico também exige vínculo e autorização profissional próprios",
    "Validar sessão e MFA conforme política aprovada; registrar autoria, horário e evento mínimo de auditoria",
    "Negar por padrão se conta, vínculo, sessão, MFA ou capacidade não puderem ser confirmados",
    "Homologar a matriz, bootstrap auditável do primeiro SUPER_ADMIN, recuperação e ciclo de desligamento antes de habilitar uso institucional",
  ],
  actions: [
    "Revisar estrutura da instituição e unidades",
    "Simular ciclo de vínculo sem salvar",
    "Revisar perfis e capacidades sem conceder acesso",
    "Conferir controles de MFA, sessão e auditoria",
  ],
  notice:
    "Protótipo visual com dados fictícios. Não coleta nem salva dados, não cria contas, unidades, setores, papéis ou sessões, não chama APIs e não concede acesso. Campos e capacidades candidatos permanecem bloqueados até aprovação institucional; papéis não herdam permissões automaticamente.",
};
