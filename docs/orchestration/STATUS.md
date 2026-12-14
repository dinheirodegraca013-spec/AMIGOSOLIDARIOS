# SIGS - acompanhamento externo

Atualizado: 2026-12-14T11:50:00Z

Repositório: dinheirodegraca013-spec/AMIGOSOLIDARIOS
Draft PR #1: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/pull/1
Head remoto antes do próximo checkpoint: a606bd18fe042ac7dde6633aaa0c87e5655b86de; main inalterada.

## CI e validação

CI remoto #21: SUCCESS no commit 21102b591fa8af0af482fd256a6e81a27aeca4a (aplicação, migrations/pgTAP/Auth/MFA/recuperação/corrida 01B e secret scan). https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49231992625. As alterações locais após essa baseline aguardam publicação e novo CI.

Validação local no código atual: **877/877 Vitest**, **15/15 Node**, typecheck, lint, build Next.js e git diff --check passaram. pgTAP local não foi executado; os novos casos vão depender do CI remoto.

## Implementação M01-M08

- M03 busca por nome/CPF/telefone/ID implementada, 53/53 testes focados; escrita futura deve persistir CPF/telefone em formato canônico.
- M05 F01-F08 versionados; UI pesquisa e envia ao M07 (5/5 focais). Campos complementares da prévia ainda não são persistidos; cadastro central e protocolo legível pendentes.
- M06 leitura serviço-setor via RPC escopada, 4/4 rota; migrations pgTAP aguardam CI. Grants continuam fechados.
- M07 POST F01-F08 e RPC atômica, 11/11 API; pgTAP aguarda CI; sem grants/policies.
- M08 validação de payload, 9/9; endpoint ainda 403 até homologação RBAC/estados/contrato M07.
- M04 não grava indicação até D00-02/03/16.
- 0 subagentes ativos neste momento.

Readiness DEV: último registro 503; Auth hospedado não foi alterado. Nenhum acesso institucional, grants/policies, migration Supabase hospedada, main ou Production foram alterados. M09-M11 permanecem planejamento/preparação, sem aceite técnico.
