## Estado do CI — 2026-12-14T14:44:13Z

- Falhas dos runs #57 e #59 corrigidas. CI #61 e #60 passaram integralmente; pgTAP 691 assertions em 32 arquivos. Evidências: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49311826378 e https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49311809165.
- 01j mantém 22 assertions; 01r tem 32; 01x tem 21. Auditoria, grants e RLS permanecem inalterados.
- Bloqueios funcionais/institucionais: persistência integral dos campos F01–F08, matriz RBAC, M08, TC073–TC084 e readiness DEV.
- Nenhuma migration hospedada ou Production alterada.

## Atualização — 2026-12-14T14:29:31Z

- CI run ID 49307635485 (#57) falhou às 14:21:38Z apenas no job DB/pgTAP. App e Gitleaks passaram.
- Causas: expectativas obsoletas em 01h/01i (9 vs 11 colunas), fixture CEP não canônica em 01r e claim do ator ausente em 01x.
- Correções locais concluídas nos quatro testes, sem alterar migration/grants/RLS e sem reduzir assertions. git diff --check PASS; novo CI depende de checkpoint.
- CI #55 SUCCESS em 232be5c segue histórico e inclui 01j 22/22; não é o CI corrente.
- Escrita de PII, RBAC/RLS, M08, readiness DEV e Production permanecem bloqueados/pendentes.

# Bloqueios e pendências atuais

Atualizado: 2026-12-14T13:46:14Z.

- CI #55 SUCCESS em 232be5c; app, migrations/pgTAP, Auth/MFA/01B e Gitleaks passaram.
- 01j aprovado: 22 assertions, snapshots allowlist e rollback; 01r CPF: 32 assertions e checksum; CI #55.
- M03 candidata tecnicamente validada; nenhum grant nem escrita operacional liberados.
- Persistência operacional F01–F08 bloqueada até homologação institucional de finalidade, trilha before/after, retenção e permissões.
- Protocolo legível não aprovado; M08 API 403; TC073–TC084 e decisões institucionais pendentes.
- Readiness DEV último HTTP 503 por cadastro público habilitado, não revalidado.
- Sem migration hospedada, grants/RLS abertos, acesso institucional, main ou Production.

