# Bloqueios atuais

Atualizado: 2026-12-14T07:02:29Z.

## Técnicos

- CI run #19: job de banco SUCCESS (migrations, pgTAP, Auth E2E e corrida 01B); Gitleaks SUCCESS.
- Job de aplicação falhou somente porque src/app/api/units/[unitId]/queue/secure-rpc.test.ts estava vazio no head anterior. 73 outros arquivos passaram; 831 testes passaram. O conteúdo local foi lido com path wildcard e publicado vazio.
- O arquivo local restaurado contém 4 testes; itest 4/4 e iome check passaram. Blob UTF-8 validado por igualdade com o conteúdo local. Ainda requer CI no novo head.
- CSV Q001–Q280 está legível e conferido no GitHub.
- M05–M08 continuam candidatos, sem aceite técnico ou homologação. Preview registrado READY, target=null; /api/health 200 e /api/ready 503 por cadastro público habilitado; não revalidado.

## Institucionais e segurança

- Matriz RBAC/RLS, alçadas, papéis e homologador aguardam aprovação; grants e políticas permanecem fechados.
- Finalidade, necessidade, base legal, acesso e retenção de dados pessoais/sensíveis aguardam aprovação.
- F01–F08 vieram da equipe; complementos, M36/M37 e RN081–RN100 são propostas.
- TC073–TC084 e homologação institucional permanecem pendentes.
- main, Production e Supabase hospedado não foram alterados.

Não há percentual global nem prazo sustentados por throughput medido. Preview não equivale a Production.
