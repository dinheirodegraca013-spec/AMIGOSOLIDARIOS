# SIGS - acompanhamento externo

Atualizado: 2026-12-14T12:15:00Z
Draft PR #1, branch codex/sigs-2.2-checkpoint-2026-12-14; head atual ce76182a8d506c96a522cf22ea50c80e6edfabbf. main inalterada.

Baseline CI #21 (21102b5) segue SUCCESS. CI #27 no ce76182: app e Gitleaks SUCCESS; pgTAP parou em asserção de teste 01j que retornou duas auditorias. Correção local restringe ao evento com audit_after.code JSON null; plano continua 22; diff-check passou. Novo CI é obrigatório.

App local previamente: 877/877 Vitest, 15/15 Node, typecheck, lint e build. pgTAP local indisponível. 0 subagentes ativos.

M05 não persiste todos os campos nem protocolo legível; M08 API está fechada; M04 aguarda decisão. Readiness DEV último registro 503. Sem acessos, grants/policies, migration hospedada, main ou Production.
