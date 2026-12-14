# Bloqueios e pendências atuais

Atualizado: 2026-12-14T12:15:00Z.

- Baseline CI #21 SUCCESS no commit 21102b5: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49231992625.
- CI #27 em ce76182: app e Gitleaks passaram; pgTAP parou em 01j por subquery com duas auditorias. A constraint corrigida aceitou code null; ajuste local filtra pelo audit_after.code JSON null, plano de 22 assertions intacto. CI remoto integral pendente.
- App local: 877 Vitest, 15 Node, typecheck, lint, build. pgTAP local indisponível.
- M05 campos do formulário/protocolo incompletos; M08 endpoint bloqueado; M04 aguarda D00-02/03/16.
- Readiness DEV último registro 503; M01/M02 e TC073-TC084 sem aceite.
Sem migration hospedada, acessos/grants, main ou Production.
