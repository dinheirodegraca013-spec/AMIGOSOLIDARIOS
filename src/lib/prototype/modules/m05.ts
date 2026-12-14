import type { PrototypeModule } from "../types";

export const m05: PrototypeModule = {
  id: "M05",
  name: "Recepção",
  group: "Operação social",
  description:
    "Protótipo visual para localizar um cadastro central e selecionar um dos formulários oficiais F01–F08.",
  maturity: "candidate",
  screens: [
    "Buscar cadastro central",
    "Selecionar formulário F01–F08",
    "Conferir campos reaproveitados",
    "Prévia de solicitação",
  ],
  metrics: [
    {
      label: "Cadastros reais",
      value: "0",
      note: "Somente pessoas demonstrativas",
    },
    {
      label: "Solicitações enviadas",
      value: "0",
      note: "Envio e armazenamento desativados",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "searchMode",
      label: "Localizar cadastro existente por",
      kind: "select",
      options: [
        "Nome",
        "CPF exato (acesso condicionado)",
        "Telefone",
        "Número interno",
      ],
    },
    {
      id: "searchQuery",
      label: "Busca demonstrativa",
      kind: "text",
      placeholder: "Use somente texto fictício; não informe dados reais",
    },
    {
      id: "beneficiaryId",
      label: "Cadastro central selecionado",
      kind: "select",
      options: ["Pessoa demonstrativa A", "Pessoa demonstrativa B"],
    },
    {
      id: "formId",
      label: "Formulário oficial",
      kind: "select",
      required: true,
      options: [
        "F01 — Falar com Santiago",
        "F02 — Falar com Márcia",
        "F03 — Currículos",
        "F04 — Psicologia",
        "F05 — Fisioterapia",
        "F06 — Psicologia Home Care",
        "F07 — Fisioterapia Home Care",
        "F08 — Equipamentos hospitalares",
      ],
    },
    {
      id: "centralProfilePreview",
      label: "Nome, endereço e contatos",
      kind: "text",
      placeholder: "Somente leitura; reutilizados do cadastro central",
    },
    {
      id: "referral",
      label: "Indicação (campo do formulário)",
      kind: "text",
      placeholder: "Exemplo fictício",
    },
    {
      id: "restrictedIdentityPreview",
      label: "RG, CPF e Cartão SUS — F02/F04–F07",
      kind: "text",
      placeholder: "Ocultos até autorização específica",
      proposed: true,
    },
    {
      id: "professionalPreview",
      label: "Profissional designado — F04–F07",
      kind: "text",
      placeholder: "Campo oficial; seleção funcional não habilitada",
    },
    {
      id: "equipmentRequested",
      label: "Equipamento solicitado — F08",
      kind: "text",
      placeholder: "Exemplo fictício de equipamento",
    },
    {
      id: "extraWorkflowFields",
      label: "Protocolo, agendamento, status e resultado",
      kind: "text",
      placeholder: "Campos complementares aguardam aprovação institucional",
      proposed: true,
    },
  ],
  columns: [
    { id: "title", label: "Cadastro demonstrativo" },
    { id: "form", label: "Formulário" },
    { id: "status", label: "Situação" },
    { id: "updatedAt", label: "Atualização" },
  ],
  records: [
    {
      id: "M05-demo-1",
      values: {
        title: "Pessoa demonstrativa A",
        form: "F01 — Falar com Santiago",
        status: "Prévia local",
        updatedAt: "—",
      },
    },
    {
      id: "M05-demo-2",
      values: {
        title: "Pessoa demonstrativa B",
        form: "F08 — Equipamentos hospitalares",
        status: "Envio bloqueado",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Pesquisar primeiro no cadastro central; busca nominal começa após três caracteres e outras buscas usam o identificador escolhido.",
    "Selecionar uma pessoa já cadastrada; os dados de identidade e contato são reaproveitados, sem criar cópias no formulário.",
    "Selecionar um formulário: F01 Santiago, F02 Márcia, F03 Currículos, F04 Psicologia, F05 Fisioterapia, F06 Psicologia Home Care, F07 Fisioterapia Home Care ou F08 Equipamentos hospitalares.",
    "Prévia dos campos oficiais: F01/F03 usam data do cadastro, indicação, nome, endereço, bairro, nascimento e telefone; F02 acrescenta RG, CPF, Cartão SUS e CEP; F04–F07 acrescentam os identificadores e profissional designado; F08 acrescenta equipamento solicitado.",
    "Data de cadastro é gerada pelo servidor; campos cadastrais vêm do cadastro central. Campos clínicos e identificadores restritos permanecem ocultos até autorização aprovada.",
    "Sem resultado, a criação de novo cadastro permanece indisponível neste protótipo.",
    "Nenhuma solicitação é enviada, persistida ou transformada em protocolo nesta simulação.",
  ],
  actions: [
    "Buscar cadastro demonstrativo",
    "Selecionar formulário oficial",
    "Visualizar prévia sem enviar",
  ],
  notice:
    "Protótipo local com dados genéricos. Não informe dados pessoais reais. Campos marcados como candidatos e fluxos complementares dependem de homologação; envio e persistência permanecem desativados.",
};
