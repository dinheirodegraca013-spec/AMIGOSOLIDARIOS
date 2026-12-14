# PRD — Sistema Integrado de Gestão Social

**Versão:** rascunho SIGS 2.1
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

O detalhamento de módulos e entregas está em `docs/00-governanca/ROADMAP.md`; os 250 questionamentos estão na matriz CSV. Q216–Q250 permanecem propostas até homologação.

## Fora do MVP

Prontuários clínicos, decisões ou planos terapêuticos; concessão completa de benefícios; estoque e doações completos; Home Care clínico; frota completa; educação completa; ERP/financeiro; integrações externas e mensagens automatizadas; BI avançado; IA; portal, aplicativo, login, pré-cadastro ou autoagendamento de beneficiários.

## Restrições e medidas de sucesso propostas

- Acesso somente interno e individual, com sessão revogável.
- Nenhuma permissão implícita por hierarquia.
- RLS/API/Storage devem negar acesso sem autorização; unidades não compartilham dados automaticamente.
- Indicadores não devem duplicar beneficiários ou contar agendamentos cancelados como atendimentos concluídos.
- Metas quantitativas de disponibilidade, desempenho, retenção, recuperação e satisfação dependem de orçamento, baseline e aprovação institucional; números demonstrativos no documento mestre não são metas homologadas.

## Gate de aceitação do produto

Cada parte precisa de critérios mensuráveis, fluxo demonstrável com dados fictícios, permissões verificadas, auditoria, migrações versionadas, regressão aprovada, revisão de segurança, documentação e homologação de responsável institucional antes da próxima parte.
