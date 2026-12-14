# Definition of Done — SIGS 2.1

Uma parte somente está concluída quando todos os itens aplicáveis abaixo têm evidência revisável:

- Requisitos e regras da parte foram homologados; escopo futuro está fora da entrega.
- Interface e fluxos funcionam com dados fictícios e são responsivos.
- Ações de UI/API/RPC/SQL/RLS/Storage respeitam o mapa RBAC aprovado.
- Migrações estão versionadas, reversíveis quando possível e revisadas; banco mantém constraints e integridade.
- Testes automatizados, funcionais, concorrência e segurança aplicáveis passaram; IDs de testes não confundem planejado com executado.
- RLS e tentativas negativas por papel/unidade/anônimo foram verificadas; clínica e grants têm testes próprios.
- Auditoria registra as operações críticas sem replicar conteúdo sensível.
- Erros, limites, acessibilidade, logs e monitoramento são tratados e documentados.
- Sem segredos no repositório e sem dados reais em desenvolvimento.
- Pull Request revisado e documentação/matriz atualizadas.
- Responsável institucional homologou a parte; gate registrado antes de iniciar a próxima.

## Gate de produção

Produção só pode ser liberada quando todos os itens aplicáveis abaixo tiverem evidência registrada. Homologar uma parte ou concluir um build não autoriza automaticamente o release.

- **Produto e governança:** escopo que será publicado está concluído e homologado por parte; não publicar a base 01A como se fosse o SIGS operacional. Responsável institucional e aprovador nominal estão registrados (D00-14); finalidade, base legal, população etária, retenção, contingência e responsabilidades estão aprovadas (D00-03/04/05 e decisões específicas do módulo).
- **Ambientes e credenciais:** projetos e credenciais Vercel/Supabase de desenvolvimento, preview e produção são separados; projeto Supabase de produção é explicitamente identificado e protegido; variáveis estão definidas no ambiente correto, revisadas por nome/escopo sem expor valores, e não há credencial privilegiada no cliente, repositório, logs ou artefatos. Signup público fica fechado quando não fizer parte do fluxo homologado.
- **Código e dados:** todas as alterações que compõem o release estão versionadas no commit revisado, a árvore de trabalho está limpa e o CI remoto passou nesse mesmo SHA imutável. Testes automatizados, funcionais, segurança e navegador aplicáveis passaram; revisão independente de código e dependências foi concluída. Migrations são revisadas, versionadas e compatíveis com o app; mudança de schema tem estratégia de correção/rollback sem depender de reset remoto. Nenhum dado real ou fixture de desenvolvimento é promovido à produção.
- **Resiliência e recuperação:** backup está configurado conforme decisão aprovada; inventário informa se PostgreSQL/Auth, Storage, migrations/seed e configuração necessários estão cobertos ou excluídos; retenção/descarte e recuperação de segredos estão definidos. Restauração foi exercitada em ambiente isolado com dados sintéticos, e integridade, componentes recuperados, RPO/RTO observados e responsável/aprovador estão registrados conforme `docs/04-seguranca/BACKUP.md`. Plano de rollback do app, migração reversível ou correção para frente, interrupção e contingência tem autoridade, responsável, passos e critérios para abortar conforme `docs/04-seguranca/CONTINGENCIA.md`.
- **Hospedagem e segurança web:** domínio e DNS pertencem ao projeto aprovado, TLS está válido, HSTS foi verificado em HTTPS, CSP nonce e cabeçalhos foram confirmados no deployment de produção; redirects, proteção de preview/SSO e acesso público/privado estão deliberados e testados. Nenhuma origem de desenvolvimento ou segredo chega à configuração de produção.
- **Operação:** monitoramento, alertas, resposta a incidente, contato responsável, logs minimizados e verificação pós-deploy estão preparados. Smoke pós-deploy cobre disponibilidade, autenticação e fluxos publicados sem expor dados pessoais; critérios de rollback estão definidos antes da publicação.
- **Liberação:** SHA aprovado é o SHA associado ao deployment Vercel e às evidências do CI; ambiente, migrations, riscos residuais e plano de rollback foram revisados. Aprovação específica de release foi registrada antes de qualquer publicação ou escrita de produção. Após o deploy, verificar o SHA/URL publicado, executar smoke e acompanhar alertas com responsável designado.

Qualquer item sem evidência, reprovado ou com decisão aplicável em aberto mantém produção bloqueada. Em 2026-12-09, a Vercel confirmou o projeto `amigosolidariosofc` com deployment `READY` em `staging`, domínio `amigosolidariosofc.vercel.app` vinculado/verificado e `live=false`. Isso confirma apenas o ambiente de teste; não há deployment de produção ativo e o gate continua aberto.
