# PRD — Sistema Integrado de Gestão Social

**Versão:** SIGS 2.1 + formulários recebidos da equipe (03/12/2026) e propostas 2.2 do solicitante (14/12/2026)
**Estado:** para revisão/homologação; não é autorização para produção.

## Problema

A instituição precisa acompanhar uma identidade de beneficiário única e o ciclo completo de visita, solicitação, encaminhamento, atendimento, resultado e pendência entre setores e unidades. O sistema deve reduzir duplicidade e perda de acompanhamento, preservando o sigilo e a finalidade assistencial.

## Usuários internos

Super Admin; Direção; Vereador (perfil candidato separado, sem permissões por padrão); Gerência; Recepção; Medicina; Enfermagem; Psicologia presencial; Fisioterapia presencial; Psicologia Home Care; Fisioterapia Home Care; Motorista; Professor; Assistência Social; Operador de Benefícios; Operador de Estoque; Operador Financeiro; Operador Patrimonial; Auditor; Voluntário. Os 19 perfis do catálogo de origem e o perfil candidato estão detalhados em `docs/04-seguranca/MATRIZ_RBAC.md`. Diretor e vereador estão no mesmo nível organizacional, sem herança de permissões entre eles.

Beneficiários, doadores e parceiros não recebem contas no MVP. O atendimento externo a eles é realizado por funcionários autorizados.

## Resultados esperados

- Identidade institucional única, com detecção de duplicidade e histórico auditável.
- Registro rastreável de visitas, protocolos, encaminhamentos, agendamentos, atendimentos e resultados.
- Visibilidade operacional de filas, prazos, pendências e capacidade dentro da unidade/função autorizada.
- Indicadores consistentes que diferenciam pessoas, visitas, solicitações, agendamentos e atendimentos realizados.
- Acesso mínimo necessário; negação por padrão; segregação clínica; auditoria sem replicar conteúdo sensível.
- Desenvolvimento com dados fictícios e produção isolada.

## Escopo do MVP

| Parte | Resultado utilizável |
|---|---|
| 01 | Login individual, usuários, perfis explícitos, unidades, RLS e auditoria |
| 02 | Catálogos e parâmetros operacionais por unidade/serviço, com permissões explícitas por recurso; inclui parâmetros D00-09 homologados de calendário/fuso, expediente, capacidade/fila, prioridades, prazos/SLA e ciclo de vida. Não altera identidade estrutural de unidade/setor; detalhes e limites entre M25/M11 estão no catálogo M02. |
| 03 | Cadastro CRM único, contatos, endereços, origem e duplicidades |
| 04 | Check-in/out, triagem administrativa e filas |
| 05 | Protocolos, encaminhamentos, responsáveis, prazos e pendências |
| 06 | Registros administrativos de atividade e resultado, sem prontuário clínico |
| 07 | Agenda básica presencial/externa e controle de conflitos |
| 08 | Histórico administrativo, qualidade, alertas internos no SIGS e indicadores operacionais básicos aprovados; sem mensagens externas, metas ou BI avançado |

O detalhamento de módulos e entregas está em `docs/00-governanca/ROADMAP.md`; o baseline atualizado prevê 37 módulos, 280 questionamentos, 100 regras e os mesmos 18 marcos. Q216–Q250 permanecem propostas da equipe; Q251–Q280 são propostas do solicitante em 14/12/2026 e aguardam homologação das métricas.

## Adendo 2.2 — formulários recebidos da equipe

Os oito formulários abaixo são requisitos de interface e fluxo informados pela equipe operacional. A recepção pesquisa a identidade central antes de abrir um formulário; uma pessoa já cadastrada mantém um único beneficiário e pode ter várias solicitações. Cada solicitação referencia o beneficiário e o serviço. A data do registro é automática. Isso não autoriza coletar dados reais nem libera os formulários em produção.

| Formulário | Campos recebidos da equipe |
|---|---|
| F01 — Atendimento institucional | Data automática; indicação; nome; endereço; bairro; data de nascimento; telefone |
| F02 — Atendimento profissional | Data automática; indicação; nome; RG; CPF; data de nascimento; Cartão SUS; endereço; bairro; CEP; telefone |
| F03 — Currículo | Data automática; indicação; nome; endereço; bairro; data de nascimento; telefone |
| F04 — Psicologia presencial | Data automática; indicação; nome; RG; CPF; data de nascimento; Cartão SUS; endereço; bairro; CEP; telefone; profissional designado |
| F05 — Fisioterapia presencial | Mesmos campos de F04 |
| F06 — Psicologia Home Care | Mesmos campos de F04 |
| F07 — Fisioterapia Home Care | Mesmos campos de F04 |
| F08 — Equipamentos hospitalares | Data automática; indicação; nome; endereço; telefone; equipamento solicitado |

**Separação entre recebido e proposto:** os campos acima vieram da equipe. Protocolo institucional, assunto/descrição, recepcionista responsável, agendamento, status, resultado e retorno para F01; fila/agenda própria e etapas de acompanhamento para F02; escolaridade, qualificações, experiências, disponibilidade, PDF, empresa e resultado para empregabilidade; e inventário, reserva, empréstimo, devolução, higienização, manutenção e baixa para equipamentos são complementos propostos no adendo. M36 — Currículos e Empregabilidade e M37 — Equipamentos Hospitalares e Assistivos são módulos candidatos, fora da liberação do MVP, até aprovação dos requisitos e marcos correspondentes.

Os formulários reutilizam o cadastro central; não haverá tabela independente de beneficiários por formulário. Campos clínicos/identificadores de saúde só podem ser solicitados quando necessários à finalidade e acessíveis por autorização explícita de perfil profissional e vínculo ativo. RG, CPF, Cartão SUS, nascimento, endereço, telefone, currículo e documentos exigem decisão de necessidade, base legal, retenção, acesso e proteção antes da coleta. Compartilhamento de currículo exige autorização específica de finalidade de empregabilidade. Indicação não define prioridade, benefício ou influência política.

## Fora do MVP

Prontuários clínicos, decisões ou planos terapêuticos; concessão completa de benefícios; estoque e doações completos; Home Care clínico; frota completa; educação completa; ERP/financeiro; integrações externas e mensagens automatizadas; BI avançado; IA; M36 — Currículos e Empregabilidade e M37 — Equipamentos Hospitalares e Assistivos (módulos propostos ainda sem aceite); portal, aplicativo, login, pré-cadastro ou autoagendamento de beneficiários.

## Restrições e medidas de sucesso propostas

- Acesso somente interno e individual, com sessão revogável.
- Nenhuma permissão implícita por hierarquia.
- RLS/API/Storage devem negar acesso sem autorização; unidades não compartilham dados automaticamente.
- Indicadores não devem duplicar beneficiários ou contar agendamentos cancelados como atendimentos concluídos.
- Metas quantitativas de disponibilidade, desempenho, retenção, recuperação e satisfação dependem de orçamento, baseline e aprovação institucional; números demonstrativos no documento mestre não são metas homologadas.

## Gate de aceitação do produto

Cada parte precisa de critérios mensuráveis, fluxo demonstrável com dados fictícios, permissões verificadas, auditoria, migrações versionadas, regressão aprovada, revisão de segurança, documentação e homologação de responsável institucional antes da próxima parte.
