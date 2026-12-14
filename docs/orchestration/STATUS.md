# SIGS — acompanhamento externo

Atualizado: 2026-12-14T13:38:43Z (checagem remota).
Draft PR #1 aberto; HEAD remoto `908ac85a47a32701de62bccbf78ddc88ecf343e4` é atualização somente documental. Último commit de código validado: `c0aac9fed5034366253ab1bf164fcb3d2261000a` (13:34:10Z). `main` permanece em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`.

## CI histórico
- #21, #29, #37, #39, #45, #46 e #47: SUCCESS nos respectivos commits.
- #45 validou 01j com 22 assertions; snapshots limitados a `name/code/status`, seleção inequívoca do evento `code=null` e rollback se a auditoria falhar.
- #45/#47 passaram aplicação, migrations/pgTAP, Auth/MFA/recuperação, corrida 01B e Gitleaks; #47 também lint/typecheck/build.
- #33/#35/#41/#43 tiveram falhas anteriores corrigidas.
- #49 em `f1fe583` falhou somente no lint por linha extra no EOF; app tests, DB/pgTAP/Auth/MFA/01B e Gitleaks passaram. Corrigido em `c0aac9f`.

## CI atual
- #53 SUCCESS no commit `c0aac9fed5034366253ab1bf164fcb3d2261000a`: aplicação (tests, lint, typecheck/build), DB/migrations/pgTAP/Auth/MFA/recuperação/01B e Gitleaks passaram.
- [Execução #53](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49298446451).
- Nenhum CI de código pendente no momento. O HEAD remoto posterior é somente documentação com `[skip ci]`.

## Verificação local
Vitest focado: 97/97 em 7 arquivos; Biome 11 arquivos; `git diff --check` passou. O CI #53 também cobriu a suíte integrada e pgTAP.

## Estado funcional
- **M03:** CPF/telefone normalizados em código candidato; cobertura local incluiu entradas inválidas/checksum/Unicode. Busca desses identificadores e gravação ficam fechadas até os gates. Constraint SQL candidata ainda não valida checksum CPF; correção está em preparação local, não publicada.
- **M05/F01–F08:** ligados ao cadastro central e protegidos contra duplicação de dados pessoais nos requests. Persistência operacional ainda bloqueada até homologar finalidade, auditoria before/after, retenção e permissões.
- **M07:** formatter de protocolo legível permanece candidato, sem exposição em API/UI até homologação do formato.
- **M06:** grants fechados. **M08:** API fail-closed (403). **M09–M11:** preparação documental.
- Readiness DEV: última medição registrada HTTP 503 por cadastro público habilitado; não revalidada.

Sem migration hospedada, grants/RLS abertos, acesso institucional, alteração de `main` ou Production.
