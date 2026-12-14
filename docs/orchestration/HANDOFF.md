# Handoff SIGS

Atualizado: 2026-12-14T11:52:00Z.

- Draft PR #1, branch codex/sigs-2.2-checkpoint-2026-12-14. Head remoto antes do novo checkpoint: a606bd18fe042ac7dde6633aaa0c87e5655b86de. Main permanece 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a.
- Baseline de código 21102b591fa8af0af482fd256a6e81a27aeca4a: CI #21 SUCCESS https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49231992625.
- Código local atual: 877/877 Vitest, 15/15 Node, typecheck, lint, build e diff-check passaram. pgTAP dos novos testes aguarda CI remoto.
- M03 busca exata local; M05 UI conecta busca e POST M07, mas não grava dados demográficos/profissional nem tem protocolo legível. M06 read RPC escopada; M07 POST transacional; M08 validação candidata porém endpoint 403 até gate institucional.
- PR #1 ainda Draft; próximo passo criar checkpoint sanitizado e aguardar CI para mudanças posteriores a 211.
- Readiness DEV último registro 503; nenhuma configuração Auth hospedada alterada.
- M01/M02, TC073-TC084 e homologação seguem bloqueados. Sem grants/policies, acesso institucional, migration hospedada ou alteração de Production/main.
