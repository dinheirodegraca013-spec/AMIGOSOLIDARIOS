# Bloqueios atuais

Atualizado: 2026-12-14T06:57:37Z.

## Técnicos

- CI run #17: testes de aplicação SUCCESS; lint falhou somente pela formatação Biome de src/app/api/units/[unitId]/queue/secure-rpc.test.ts. A correção local passou iome format e iome check; ainda precisa CI remoto no novo head.
- CI run #17: job de banco SUCCESS — migrations, pgTAP, Auth E2E e regressão concorrente 01B passaram; Gitleaks SUCCESS.
- CSV Q001–Q280 remoto está agora em UTF-8 legível, comparado exatamente ao conteúdo local.
- M05–M08 continuam candidatos, sem aceite técnico ou homologação. Preview registrado READY, target=null; /api/health 200 e /api/ready 503 por cadastro público habilitado; não revalidado.

## Institucionais e segurança

- Matriz RBAC/RLS, alçadas, papéis e homologador aguardam aprovação; grants e políticas permanecem fechados.
- Finalidade, necessidade, base legal, acesso e retenção de dados pessoais/sensíveis aguardam aprovação.
- F01–F08 vieram da equipe; complementos, M36/M37 e RN081–RN100 são propostas.
- TC073–TC084 e homologação institucional permanecem pendentes.
- main, Production e Supabase hospedado não foram alterados.

Não há percentual global nem prazo sustentados por throughput medido. Preview não equivale a Production.
