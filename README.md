# SIGS — Amigos Solidários

Aplicação web interna em desenvolvimento. O código 01C oferece login, recuperação controlada, troca de senha e TOTP para uma conta sintética autorizada. Login e logout da conta candidata foram validados no app local contra o Supabase DEV; a tela autenticada ainda nega acesso institucional. TOTP e recuperação por email passaram ponta a ponta com conta descartável e Mailpit na stack local. Recuperação/MFA em conta institucional, autenticação pela Preview e homologação institucional seguem pendentes. A senha temporária da conta indicada não foi guardada. A 01B existe como schema provisório apenas na stack local, sem acesso pela API nem dados reais.

## Estado atual da implantação

- Preview Vercel publicada diretamente em 13/12: `dpl_BQBQKhVGYTbT8p656SCeHExiTcT8` `READY`, `target=null`, sem alias confirmado; build remoto passou após corrigir dependências opcionais Linux ausentes no lockfile. Smoke via conector autenticado: `/`, assets CSS/JS e `/api/health` 200; `/api/ready` 503 porque o cadastro público continua ativo no Supabase DEV. Projeto `live=false`, SSO ativo e login autenticado pela Preview não testado. Não há Production ativa confirmada. GitHub permanece sem push; o deployment direto não publicou branches/ref.
- O projeto está `live=false`; o deployment mais recente está READY, mas com `target=null` e sem aliases. Os metadados consultados não confirmam um deployment Production ativo nem permitem afirmar o estado público atual do domínio.
- O repositório GitHub `dinheirodegraca013-spec/AMIGOSOLIDARIOS` está público e vazio, sem refs remotas; o estado atual segue no worktree e não foi publicado nesse repositório. O workflow CI remoto ainda não foi executado. Consulte o checklist de execução para evidências e pendências completas.

## Requisitos

- Node.js 24.x (`engines.node`); build verificado localmente com Node 24.13.0.
- npm.
- Python 3 disponível na distribuição WSL para filtrar a saída de configuração local.
- **Estado da stack local (rechecado em 13/12/2026):** o Supabase CLI 3.5.0 na Kali WSL lista 14/14 migrations aplicadas no banco local `127.0.0.1:26170`. `supabase test db` passou 148/148 em sete arquivos, incluindo 76/76 no ciclo 01B; os dados de negócio permaneceram vazios após rollback. Essa verificação foi local; o Supabase DEV hospedado e Production não foram alterados.
- Em 2026-12-05, o solicitante esclareceu que `ephujmowttoqckmlizpm` é o Supabase **DEV**. Ele é usado somente no Preview da Vercel; Production precisa de um projeto Supabase separado, ainda não informado nem configurado. A stack local isolada no WSL continua sendo o destino para desenvolvimento da 01B.

## Executar localmente

1. Instale as dependências com `npm ci`.
2. Na distribuição WSL, instale o Supabase CLI 3.5.0 e adicione `~/.local/bin` ao `PATH`. A stack usa PostgreSQL 17.12, compatível com a exigência 15+ da CLI 3.5.0; use a mesma versão do CLI para iniciar e administrar esta stack. Veja as [notas oficiais da versão](https://github.com/supabase/cli/releases/tag/v3.5.0). Na pasta do projeto, execute `supabase start --preparation on-demand --frozen`; a opção `--frozen` evita mudanças silenciosas em `supabase.lock`, e o CLI reusa o runtime persistido (Docker nesta instalação). A saída inicial do CLI também mostra chaves secretas locais; não cole nem compartilhe esse bloco.
3. Na pasta do projeto dentro do WSL, rode o comando abaixo e copie as duas linhas exibidas para `.env.local`. O filtro só mostra a URL e a chave publishable; não rode nem compartilhe a saída completa de `supabase status --env`.

   ```sh
   supabase status --output-format json | python3 -c 'import json,sys; e=json.load(sys.stdin)["env"]; print("NEXT_PUBLIC_SUPABASE_URL="+e["API_URL"]); print("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="+e["PUBLISHABLE_KEY"])'
   ```

   Nunca copie `SECRET_KEY` nem `SERVICE_ROLE_KEY` para `.env.local` ou qualquer variável `NEXT_PUBLIC_`.
4. Para reconstruir a stack local, execute `supabase db reset` (isso apaga somente o banco Supabase local). O reset aplica as migrations 01A e o schema provisório local 01B; a 01B cria apenas a raiz Amigos Solidários, sem unidades, usuários ou dados de beneficiários. A migration mantém RLS habilitada e sem policies, e revoga privilégios dos papéis da API. Não habilite CRUD, policies nem dados reais até homologar os gates da 01B. O Supabase `ephujmowttoqckmlizpm` foi reclassificado pelo solicitante como DEV e é usado apenas no Preview Vercel; não o use em Production. A Production Supabase ainda precisa ser selecionada separadamente.

   **Snapshot de 08/12/2026:** na Vercel, `amigosolidariosofc` tinha `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST` somente em Preview, com o DEV escolhido pelo solicitante. O deployment `dpl_7CXo6XjuEGBBTcR7C9pKxeADcxni` aplicou aquela configuração; `/api/ready` respondeu 200 e Auth estava alcançável naquela verificação. Isso não descreve o estado do deployment atual. As variáveis de Production permanecem sem Supabase até existir um projeto Production separado e aprovado; os hosts são allowlists exatas e não são segredos.
5. Para desenvolvimento local, execute `npm run dev` e abra `http://127.0.0.1:3000`. Os servidores locais escutam somente em `127.0.0.1`. Um `npm run start` local sem `VERCEL_ENV` confiável fica em alvo não classificado: CSP não libera o Supabase e `/api/ready` responde 503; isso evita que um servidor local use credenciais de Production. Ao terminar, pare a stack com `supabase stop`.

A configuração local bloqueia inscrição pública e exposição automática de tabelas. Migrations revogam também privilégios padrão de tabelas/sequências `public` e `EXECUTE` em funções públicas criadas por `postgres`; qualquer acesso futuro exige `GRANT` explícito revisado e RLS nas tabelas. No projeto `ephujmowttoqckmlizpm`, hoje classificado pelo solicitante como DEV, `EXECUTE` de `PUBLIC`, `anon`, `authenticated` e `service_role` foi revogado na função `public.rls_auto_enable()`; verificação read-only em 2026-12-06 confirmou somente `postgres` com EXECUTE e o event trigger `ensure_rls` ativo. Isso não significa que há tabelas de negócio ou Auth de usuário configurados. `supabase/seed.sql` permanece sem dados até a aprovação de fixtures sintéticas; nenhum usuário de exemplo é criado. Nunca use chaves privilegiadas em variáveis `NEXT_PUBLIC_` nem informe dados pessoais reais.

## Verificações

- `npm test` — testes da configuração Supabase, CSP e integridade dos documentos.
- `supabase db reset` seguido de `supabase test db` — valida migrations da 01A e o schema provisório, fechado, da 01B somente na stack local; exige a stack Supabase iniciada e apaga somente os dados locais. O resultado não homologa a 01B nem libera API, CRUD, login ou dados reais. Não use esses comandos com alvo remoto.
- `npm run typecheck` — verificação TypeScript.
- `npm run lint` — análise estática.
- `npm run build` — build de produção local.
- E2E Auth/MFA: instale Chromium (`npx playwright install chromium`), inicie a stack Supabase local e execute `npm run test:e2e:local-auth`. Usa conta descartável/Mailpit local, testa browser/CSP, logout e refresh, e limpa os dados ao terminar.
- `.github/workflows/ci.yml` — no GitHub, roda verificações em push/PR e varredura Gitleaks do histórico completo com permissão somente de leitura; a execução remota depende do código estar no repositório.
- `GET /api/health` — liveness dinâmica por requisição (`checkedAt`, `Cache-Control: no-store`), sem consulta ao Supabase; resposta saudável não comprova prontidão do banco nem funcionalidade dos módulos.
- `GET /api/ready` — valida a configuração Supabase, consulta `/auth/v1/health` e confirma em `/auth/v1/settings` que novos cadastros estão desativados. Usa a chave publicável, um limite total compartilhado de 8 s para as consultas Auth/REST e não segue redirecionamentos. Retorna 503 se Auth estiver indisponível, se a política de cadastro estiver aberta ou não puder ser confirmada. Não expõe URL, chave nem resposta remota. O check não comprova disponibilidade do Postgres. A última evidência de runtime registrada retornou 503 por cadastro público habilitado no Supabase DEV; a checagem atual da Vercel foi somente de metadados e não repetiu a rota.

## Sequência do projeto

As entregas e seus critérios estão em `docs/00-governanca/PARTE_01_M01.md`. Cada subparte precisa ser concluída e homologada antes da seguinte; o desenvolvimento não configura nem autoriza produção.
