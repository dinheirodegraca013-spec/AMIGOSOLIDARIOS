# Bloqueios e pendências atuais

Atualizado: 2026-12-14T12:05:00Z.

## CI
- Baseline #21 SUCCESS no commit 21102b5: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49231992625
- CI #25 no commit d184f58: app e Gitleaks passaram; banco/pgTAP falhou somente na constraint de snapshots e nas assertions 01h/01i incompatíveis com duas colunas novas. 01n/01o truncaram como consequência da falha do update.
- Correção local reviewed: exige ambos snapshots, chaves exatas name/code/status, aceita code JSON null; 01h/01i usam 9 colunas e 01j adiciona teste. pgTAP local não disponível; próximo CI é o gate.
- Localmente: 877 Vitest, 15 Node, typecheck, lint, build e diff-check passaram antes deste ajuste SQL.

## Produto/ambiente
M05 não persiste todos os campos nem tem protocolo legível. M08 endpoint permanece 403. Readiness DEV último registro 503. M01/M02 e TC073-TC084 aguardam aceite. Privilégios seguem fechados.
Sem migration hospedada, acesso institucional, mudança em main ou Production.
