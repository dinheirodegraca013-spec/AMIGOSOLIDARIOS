# SIGS — acompanhamento externo

Atualizado: 2026-12-14T13:42:54Z (checagem remota).
Draft PR #1 aberto; último commit de código 232be5c6aa3fe28410cffefae1d082d4aca3c0a5. CI #55 está em andamento. main permanece em 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a.

## CI
- #45 SUCCESS em 2a23119, incluindo migrations/pgTAP e teste 01j; 01j mantém 22 assertions, snapshots limitados a name/code/status, seleção inequívoca de code=null e rollback sob falha de auditoria.
- #46/#47 SUCCESS em 7eccf35.
- #49 falhou apenas no lint EOF de teste M03; corrigido em c0aac9f; #53 passou integralmente.
- #55 IN_PROGRESS no commit 232be5c para migration candidata de CPF. [Execução](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49299882751).
- Revisão independente confirmou algoritmo, search_path vazio, ACL revogada e contagem 32 assertions; grants/RLS fechados.

## Verificação local
Vitest focado 97/97 em 7 arquivos, Biome 11 arquivos e diff-check aprovados antes da migration CPF. pgTAP local indisponível (CLI/psql/Docker ausentes); validação da migration aguarda #55.

## Estado funcional
- M03: normalizadores de CPF/telefone; constraint candidata valida dígitos verificadores. pgTAP 01r tem 32 assertions; ainda sem validação CI, escrita ou acesso.
- M05/F01–F08: ligados ao cadastro central; testes impedem duplicação de dados pessoais em requests. Persistência operacional bloqueada até homologar finalidade, auditoria before/after, retenção e permissões.
- M07: formatter legível candidato, sem exposição à API/UI até homologação.
- M06 grants fechados; M08 API fail-closed (403); M09–M11 preparação documental.
- Readiness DEV: último HTTP 503 por cadastro público habilitado; não revalidado.

Sem migration hospedada, grants/RLS abertos, acesso institucional, main ou Production.
