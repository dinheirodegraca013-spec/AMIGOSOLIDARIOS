# Bloqueios atuais

Atualizado: 2026-12-14T06:53:09Z.

## Técnicos

- CI run #15 falhou. O job de aplicação encontrou a matriz CSV Q001–Q280 ilegível no head anterior, deixando 215 fixtures sem parse. Blobs substitutos em UTF-8 foram reconstruídos e a leitura remota foi comparada exatamente com o conteúdo local.
- O job de banco falhou durante setup da regressão 01B: inserção de unidades sem os claims de ator (equest.jwt.claim.sub/equest.jwt.claims) exigidos pela auditoria. Setup corrigido localmente para usar ator sintético em transação; trigger/auditoria não foram enfraquecidos. ash -n e diff-check passaram, mas não houve execução da regressão contra PostgreSQL local.
- Vitest local focado passou 53/53. pgTAP local não executado: stack Supabase local parada.
- A branch ainda precisa receber os blobs corrigidos e executar novo CI; nenhum resultado deve ser presumido.
- Preview amigosolidariosofc foi registrado READY, target=null; /api/health 200 e /api/ready 503 por cadastro público habilitado. Não revalidado.
- M05–M08 são candidatos sem aceite técnico ou homologação.

## Institucionais e segurança

- Matriz RBAC/RLS, alçadas, papéis e homologador aguardam aprovação; grants e políticas permanecem fechados.
- Finalidade, necessidade, base legal, acesso e retenção de dados pessoais/sensíveis aguardam aprovação.
- F01–F08 vieram da equipe; complementos, M36/M37 e RN081–RN100 são propostas.
- TC073–TC084 e homologação institucional permanecem pendentes.
- main, Production e Supabase hospedado não foram alterados.

Não há percentual global nem prazo sustentados por throughput medido. Preview não equivale a Production.
