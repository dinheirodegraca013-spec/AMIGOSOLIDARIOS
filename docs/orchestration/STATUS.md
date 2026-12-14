# SIGS — acompanhamento externo

Atualizado: 2026-12-14T13:35:17Z (checagem remota).
Draft PR #1 aberto; head de código `c0aac9fed5034366253ab1bf164fcb3d2261000a`, commitado às 13:34:10Z. O commit seguinte desta branch sincroniza apenas os ledgers. `main` permanece em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`.

## CI histórico
- #21, #29, #37, #39, #45, #46 e #47 — SUCCESS nos respectivos commits.
- #45 validou 01j com 22 assertions, snapshots restritos a `name/code/status`, seleção inequívoca de `code=null` e rollback se a auditoria falhar.
- #45 executou app, lint, typecheck, builds, migrations/pgTAP, Auth/MFA/recuperação, corrida 01B e Gitleaks; #47/#46 também passaram nos jobs completos.
- #33/#35/#41/#43 tiveram falhas anteriores de lint/sintaxe corrigidas posteriormente.

## CI do checkpoint atual
- #49 em `f1fe583e380fe75e89b692baa94771795f7e0d51`: **FAILURE somente no lint** por linha extra no EOF de `identity-input.test.ts`. Testes da aplicação passaram; DB/migrations/pgTAP/Auth/MFA/01B e Gitleaks passaram; typecheck/build foram pulados após o lint.
- Correção da linha final publicada em `c0aac9fed5034366253ab1bf164fcb3d2261000a`. Biome focal e diff-check locais passaram.
- #53 está **PENDING** para `c0aac9f`, observado às 13:32:18Z. Ainda não há resultado; sucesso anterior não valida este commit.

## Verificação local
Vitest 97/97 em 7 arquivos; Biome 11 arquivos e `git diff --check` aprovados. Typecheck e build completos não foram repetidos neste checkpoint. pgTAP local não está disponível.

## Estado funcional
- **M03:** CPF/telefone normalizados em código candidato; 41 testes unitários focados. A busca por esses identificadores e qualquer gravação continuam atrás dos gates institucionais. A constraint SQL candidata ainda não verifica checksum CPF.
- **M05/F01–F08:** testes protegem identidade central e rejeitam a duplicação de dados pessoais nas solicitações. Persistência operacional de dados pessoais ainda bloqueada até aprovação de finalidade, auditoria before/after, retenção e permissões.
- **M07:** formatter de protocolo é candidato isolado e não é exposto na API/UI até homologação do formato.
- **M06:** grants fechados. **M08:** API fail-closed (403). **M09–M11:** somente preparação documental.
- Readiness DEV: última medição registrada HTTP 503 por cadastro público habilitado; não revalidada.

Sem migration hospedada, alteração de RLS/grants, acesso institucional, mudança em `main` ou Production.
