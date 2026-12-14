# SIGS — painel de acompanhamento

Atualizado: 2026-12-14T07:02:29Z

Repositório: dinheirodegraca013-spec/AMIGOSOLIDARIOS
Branch: codex/sigs-2.2-checkpoint-2026-12-14
Draft PR #1: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/pull/1
Head verificado antes deste checkpoint: 018ec16bafe08ec3b9b993517a7ba2eab0b3810d (72 arquivos)
Base main: 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a

## Estado verificado

- CI run #19: job de banco SUCCESS, incluindo migrations, pgTAP, Auth E2E e corrida 01B de duas sessões; Gitleaks SUCCESS.
- Job de aplicação falhou porque src/app/api/units/[unitId]/queue/secure-rpc.test.ts chegou vazio no head anterior; 73 outros arquivos passaram e 831 testes passaram. Causa: leitura local com wildcard de caminho contendo colchetes.
- O arquivo foi refeito com seus quatro testes; leitura do blob UTF-8 foi comparada exatamente ao local. Vitest focado: 4/4; Biome check passou. Novo CI aguardando publicação.
- A matriz CSV Q001–Q280 permanece legível no GitHub e foi comparada ao conteúdo local.
- Snapshot do runtime: agente principal e agente de governança ativos; demais agentes observados concluídos ou interrompidos. Métricas de duração, consumo e produtividade indisponíveis.
- M05–M08 são candidatos sem aceite técnico/homologação. RBAC/RLS e acessos institucionais permanecem fechados.
- Preview registrado antes: READY, target=null; health 200, readiness 503 por cadastro público habilitado. Não revalidado.
- main, Production e Supabase hospedado não foram alterados.

## Próximas ações

Publicar os quatro testes restaurados e ledgers; acompanhar CI do novo head. Manter os gates institucionais fechados.
