# SIGS — acompanhamento externo

Atualizado: 2026-12-14T13:17:25Z (checagem remota)
Draft PR #1 permanece aberto em modo Draft. Último commit de código verificado: `7eccf351eb69e011b610610be34a375aaa3405a4`. Escopo documental SIGS 2.2 (F01–F08, Q251–Q280 e RN081–RN100) também sincronizado neste checkpoint; propostas continuam pendentes de homologação. `main` permanece em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`.

## CI histórico
- #21 — SUCCESS, baseline em `21102b5`.
- #29 — SUCCESS; correção pgTAP 01j, 22 assertions, sem enfraquecer auditoria.
- #31 — SUCCESS, checkpoint documental.
- #33 e #35 — falhas de lint por whitespace final, corrigidas.
- #37 e #39 — SUCCESS nos checkpoints anteriores.
- #41 — FAILURE (lint e sintaxe em 01s); #43 — FAILURE somente de lint. Corrigidos depois.
- #45 em `2a23119` — SUCCESS: testes, lint, typecheck, builds, migrations/pgTAP, Auth/MFA/recuperação, corrida 01B e Gitleaks. [Execução]( https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49290616611 ).

## CI atual
- #47 em `7eccf351eb69e011b610610be34a375aaa3405a4` — SUCCESS em todos os jobs: aplicação, migrations/pgTAP, Auth/MFA/recuperação, corrida 01B e Gitleaks. [Execução]( https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49292402096 ).
- #46 — SUCCESS no mesmo HEAD; execução repetida do evento de push. [Execução]( https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49292393608 ).
- A validação pgTAP incluiu 01j, 01r (M03), 01u–01w (M06), além de migrations e testes do banco.

O commit documental `1bcd920` antecede esta sincronização; o adendo e os ledgers são documentação, sem alteração no código validado em #47.

## Estado candidato
- **M03:** normalização de CPF/telefone para busca; gate fail-closed para esses modos até aprovação. A migration candidata restringe CPF a 11 dígitos e telefone a 8–15 dígitos; 01r passou no CI. A API não grava esses campos.
- **M05/F01–F08:** dados pessoais não são duplicados em cada solicitação. A coleta e persistência completa dos campos oficiais seguem bloqueadas até aprovação do fluxo cadastral central auditável. Revisão dos contratos: 30/30 testes focados; suíte integrada local: 159/159 em 10 arquivos.
- **M06:** RPCs de leitura exigem papel aprovado vinculado à atribuição ativa da unidade. 01u–01w passaram no CI; grants continuam fechados.
- **M07:** solicitação candidata e validação de formulário passaram no CI. O código legível de protocolo segue não homologado; teste impede sua exibição.
- **M08:** endpoint permanece fail-closed (403). M09–M11 seguem em preparação documental.
- **Readiness DEV:** último registro disponível é HTTP 503 às 12:32:41Z por `publicSignupPolicy=enabled`; não foi revalidado nesta checagem.

Sem grants/RLS abertos, usuário institucional, migration hospedada, homologação ou mudança em Production.
