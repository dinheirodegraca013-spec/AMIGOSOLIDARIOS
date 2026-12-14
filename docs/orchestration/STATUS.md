# SIGS — acompanhamento externo

Atualizado: 2026-12-14T13:29:37Z (checagem remota).
Draft PR #1 aberto; branch `codex/sigs-2.2-checkpoint-2026-12-14`. Último commit no PR: `f1fe583e380fe75e89b692baa94771795f7e0d51` (testes M03; CI ainda não listado). Último código aprovado pelo CI: `7eccf351eb69e011b610610be34a375aaa3405a4`. `main` permanece em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`.

## CI histórico

- #21, #29, #37, #39 e #45 passaram nos respectivos commits.
- #45 passou no commit `2a2311987fdf6ab9bf5a40d769dfdef0ac6f0591`, incluindo aplicação, migrations/pgTAP, Auth/MFA/recuperação, corrida 01B e Gitleaks.
- #45 validou 01j: 22 assertions; snapshots restritos a `name/code/status`; evento `code=null` selecionado sem ambiguidade; falha na auditoria reverte a atualização.
- #46 e #47 passaram no commit `7eccf351eb69e011b610610be34a375aaa3405a4`, incluindo aplicação, DB/pgTAP, Auth/MFA/recuperação, 01B e Gitleaks.
- #33, #35, #41 e #43 falharam antes em lint/sintaxe; correções seguintes foram validadas por #45/#47.

## CI atual e pendente

- Último CI verde: #47, commit `7eccf351eb69e011b610610be34a375aaa3405a4`.
- Checkpoint mais recente: `f1fe583e380fe75e89b692baa94771795f7e0d51`, publicado às 13:27:36Z; acrescenta somente testes de normalização CPF/telefone.
- Na consulta às 13:29:37Z, GitHub Actions ainda não listava execução associada ao commit `f1fe583`. Portanto, seu CI está **pendente de aparecer e concluir**; o sucesso dos commits anteriores não valida este checkpoint.
- Verificação local desta rodada: Vitest 97/97 em 7 arquivos; Biome em 11 arquivos e `git diff --check` passaram. Typecheck/build completos não foram repetidos.

## Estado funcional

- **M03:** CPF e telefone têm normalizadores de entrada. Busca por esses identificadores continua sujeita ao gate institucional. API não grava esses campos; constraint SQL candidata ainda não verifica o checksum do CPF.
- **F01–F08/M05:** formulários ligados ao cadastro central e versionados. Os testes protegem contra duplicar dados pessoais dentro de solicitações. Campos cadastrais continuam sem coleta/persistência operacional até aprovação da finalidade, auditoria before/after, retenção e permissões.
- **M07:** criação de solicitação candidata; formatter de protocolo legível continua isolado, não exposto à API/UI até aprovação do formato.
- **M06:** RPCs candidatas; grants fechados. **M08:** API fail-closed (403). **M09–M11:** preparação documental, sem aceite de implementação.
- Readiness DEV: última medição registrada HTTP 503 por cadastro público habilitado; não revalidada nesta rodada.

Nenhuma migration hospedada, grant/RLS, acesso institucional, alteração de `main` ou Production foi realizada.
