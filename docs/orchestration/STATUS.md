# SIGS — acompanhamento externo

Atualizado: 2026-12-14T12:39:43Z (verificação remota)
Draft PR #1: codex/sigs-2.2-checkpoint-2026-12-14; head verificado 63522577653d1a6afba99738f75372bd687901a9. `main` permanece inalterada.

## CI histórico
- #21 em `21102b5`: SUCCESS — baseline preservada.
- #29 em `80b3adb`: SUCCESS — validou correção pgTAP 01j; 22 assertions e controles de auditoria mantidos.
- #31 em `259f9d1`: SUCCESS — checkpoint documental.
- #33 e #35: falhas históricas apenas de Biome/whitespace; corrigidas antes do #37.
## CI atual
- #37 em `63522577653d1a6afba99738f75372bd687901a9`: SUCCESS em todos os jobs (app, DB/migrations/pgTAP/Auth/MFA/recovery/01B e Gitleaks). [Evidência](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49286375941).
## Próximo CI pendente
Nenhum no head remoto atual. Correções recentes de M05 e bloqueio explícito M03 para buscas CPF/telefone estão no workspace local, ainda sem commit e sem CI; exigem testes e novo checkpoint.

## Estado funcional
- M03: normalização CPF/telefone para pesquisa e protocolo candidate formatter; persistência central de campos adicionais continua bloqueada. A busca por CPF/telefone recebeu gate fail-closed local após revisão, ainda sem publicação.
- M05/F01–F08: fluxo candidato. Revisão identificou risco de duplicar dados cadastrais em cada solicitação; remoção de `form_data` e bloqueio até fluxo central com auditoria aprovada estão em andamento localmente.
- M06/M07: candidatos validados no CI #37; não homologados e sem grants.
- M08: endpoint permanece fail-closed; M09–M11 estão em preparação documental.
- Readiness DEV: último resultado verificado 2026-12-14T12:32:41Z, HTTP 503 por cadastro público habilitado no Supabase DEV.

Dois subagentes foram observados em execução no runtime no horário deste checkpoint; a capacidade máxima não é a contagem de agentes efetivamente ativos.

Sem acessos institucionais, grants/policies, migrations hospedadas, homologação ou alteração em Production.
