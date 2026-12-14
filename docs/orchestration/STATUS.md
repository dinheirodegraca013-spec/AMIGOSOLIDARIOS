# SIGS — painel de acompanhamento

Atualizado: 2026-12-14T06:53:09Z

Repositório: dinheirodegraca013-spec/AMIGOSOLIDARIOS
Branch: codex/sigs-2.2-checkpoint-2026-12-14
Draft PR #1: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/pull/1
Head verificado antes deste próximo checkpoint: ea4c7f145d7bb50fbf6f21afb71faefe9bffe3a5 (71 arquivos)
Base main: 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a

## Estado verificado

- CI run #15 falhou. No job de aplicação, a matriz CSV Q001–Q280 no head anterior foi publicada com conteúdo ilegível; 215 fixtures não foram parseadas. O blob UTF-8 substituto foi reconstruído e conferido por igualdade com o arquivo local.
- O job de banco também falhou no setup da regressão 01B: as unidades do fixture foram inseridas sem equest.jwt.claim.sub/equest.jwt.claims; a auditoria exige ator. O setup local foi corrigido para definir claims de ator sintético dentro da transação; auditoria permanece intacta. ash -n e git diff --check passaram; a regressão não foi executada contra PostgreSQL local.
- Vitest local focado: 53/53 passou. pgTAP local não foi executado porque a stack Supabase local não estava ativa.
- Snapshot do runtime: agente principal e agente de governança ativos; demais agentes observados concluídos ou interrompidos. Métricas de duração, consumo e produtividade indisponíveis.
- M05–M08 são candidatos sem aceite técnico/homologação. RBAC/RLS e acessos institucionais permanecem fechados.
- Preview registrado antes: READY, target=null; health 200, readiness 503 por cadastro público habilitado. Não revalidado neste checkpoint.
- main, Production e Supabase hospedado não foram alterados.

## Próximas ações

Publicar blobs UTF-8 e setup 01B validados; acompanhar novo CI após publicação. Manter os gates institucionais fechados.
