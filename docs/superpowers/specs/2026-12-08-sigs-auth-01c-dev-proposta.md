# Proposta de desenho — Autenticação 01C em DEV

**Estado:** desenho técnico aprovado em 2026-12-08; o plano detalhado foi revisado e a implementação técnica está em andamento/exercitada em DEV e na stack local com contas sintéticas. Isso não homologa decisões institucionais nem autoriza Production.

**Escopo:** preparar a integração do login institucional do SIGS ao Supabase DEV `ephujmowttoqckmlizpm` e ao Preview da Vercel. Não autoriza ativação operacional nem publicação em Production.

## Objetivo

Substituir a prévia visual do login por um fluxo real, testável com contas sintéticas em DEV, preservando acesso fechado por padrão, sem cadastro público e sem concessão automática de permissões.

## Estado técnico observado — 13/12/2026

- O formulário chama handlers same-origin de Auth. Login e logout da conta candidata foram validados no Supabase DEV em 12/12; o workspace negou acesso institucional porque o papel ainda é `null`.
- O Proxy renova sessões e grava cookies/cabeçalhos; a stack local passou o E2E sintético de login, logout, TOTP/AAL2, recuperação/Mailpit e refresh. Isso não homologa a conta institucional nem o Preview autenticado.
- A integração usa `@supabase/ssr` `0.12.7`, com clientes separados para Server Component, Proxy e Route Handler; operações Auth sensíveis continuam no servidor e sem chave privilegiada no navegador.
- Supabase CLI 3.5.0 e Docker estão disponíveis no Kali WSL; a stack local passou pgTAP 151/151 em sete arquivos. O Supabase DEV hospedado está `ACTIVE_HEALTHY` com cinco migrations; migrations 01B permanecem locais.

## Decisões já informadas pelo solicitante

- `ephujmowttoqckmlizpm` é o Supabase DEV usado pelo Preview.
- Não deve haver cadastro público.
- Cargos hierárquicos não herdam permissões; as permissões são explícitas por função.
- Dados de Production permanecem separados e intocados.
- Em 2026-12-08, o solicitante aprovou seguir com implementação e verificação em DEV/Preview usando contas sintéticas. Isso autoriza somente contas fictícias sem privilégios ou dados reais; não homologa onboarding operacional, bootstrap de `SUPER_ADMIN`, RBAC ou MFA para usuários reais.

## Desenho técnico proposto

1. Usar Supabase Auth por e-mail e senha para autenticar; nenhuma autorização de negócio será inferida de `user_metadata`, estado do cliente ou da hierarquia. Depois de D00-15/16, permissões serão consultadas segundo a matriz aprovada e protegidas também por RLS; até lá, ficam negadas.
2. Implementar sessão SSR com `@supabase/ssr` (versão atual fixada em `package.json`), Proxy renovando tokens antes da renderização e propagação correta de cookies/cabeçalhos anti-cache em respostas; falhas ao persistir sessão devem ser visíveis e testadas. Este fluxo não usa client Supabase no navegador, permitindo cookies `HttpOnly`; reavaliar a escolha se qualquer função cliente precisar ler a sessão. Proxy `getClaims()` verifica assinatura/expiração; áreas protegidas também consultam `getUser()` para confirmar a identidade perante Auth e rejeitam falhas do provedor; `getSession()` sozinho não é prova de identidade confiável.
3. Exigir MFA antes de conceder privilégio `SUPER_ADMIN`. A exigência e o método para os demais perfis ficam configuráveis apenas após decisão institucional; até lá, nenhum perfil recebe privilégios de negócio.
4. Recuperação de senha deve responder sem revelar se uma conta existe, inclusive diante de throttling/erro do provedor, limitar abuso com os limites Auth do Supabase em DEV e usar retorno permitido do Preview. Como chamadas SSR partem da Vercel, não confiar em IP do cliente encaminhado sem suporte formal; a Supabase exige chave secreta para `Sb-Forwarded-For`, que este desenho proíbe. Callback deve trocar o código PKCE no servidor e redirecionar imediatamente para uma URL interna limpa, sem HTML, sem cache e sem logar a URL/código. Vercel Runtime Logs expõem metadados de Search Params; considerar o código potencialmente visível a quem lê logs, validar acesso/retenção antes de Production e manter o código de uso único vinculado ao verifier PKCE. Antes de expor Auth em Production, exigir controle de abuso durável aprovado (edge/distribuído), nunca memória local de uma Function. Recuperação de MFA privilegiada não terá bypass técnico: dependerá de procedimento alternativo com verificação independente aprovado pela instituição.
5. Contas operacionais serão provisionadas por fluxo administrativo restrito e auditável; convite, se adotado, não poderá trocar destinatário, papel ou unidade. O primeiro `SUPER_ADMIN` exige bootstrap nominal, autorizado e atômico, sem rota pública de inscrição ou autoelevação. Se uma operação exigir Auth Admin API, sua credencial privilegiada ficará somente no servidor e o endpoint/control plane terá autenticação do operador, autorização institucional, validação de alvo, trilha de auditoria, proteção contra replay/concorrência e testes; nunca será usada no navegador nem como atalho das operações normais de negócio.
6. Fazer testes exclusivamente com contas e dados sintéticos no DEV. A criação/uso de conta sintética está autorizada pelo solicitante, mas exige canal suportado de administração do Supabase; não gravar diretamente em `auth.users`, não habilitar signup público e não expor credencial privilegiada. O endpoint de recuperação só encaminha um pedido remoto quando `SIGS_DEV_RECOVERY_EMAIL_APPROVED=true`, a origem é aprovada e `SIGS_DEV_RECOVERY_TEST_EMAIL` corresponde exatamente ao e-mail do usuário sintético allowlisted (`SIGS_DEV_AUTH_TEST_USER_EMAIL`). O exemplo mantém o sinalizador `false`; antes de habilitá-lo, confirmar que o destinatário é uma caixa de teste controlada e que o SMTP do DEV está configurado para ela. O código não verifica automaticamente essa configuração SMTP. Testes sem essa aprovação devem usar mocks ou Mailpit local. Alterações de projeto permanecem limitadas ao DEV e Preview.

## Decisões institucionais ainda necessárias

Antes de ativar autenticação para usuários, a instituição deve fechar D00-04, D00-14, D00-15 e D00-16: população etária permitida e salvaguardas; autoridade de aceite; autoridade e verificação de identidade para criar, ativar, suspender e recuperar contas e para o primeiro `SUPER_ADMIN`; perfis obrigados a usar MFA; método e recuperação de fator; prazos e revogação de sessão; logout/timeout; convite/verificação; e matriz completa de permissões por papel, recurso, ação, campos, unidade, vínculo e finalidade. D00-24 governa formalmente as operações de negócio no Preview.

Enquanto essas decisões estiverem abertas, não autenticar usuários reais, emitir privilégios de negócio, habilitar primeiro `SUPER_ADMIN` nem publicar operações institucionais. O solicitante autorizou o fluxo técnico e testes autenticados somente com conta sintética DEV sem privilégios; MFA pode ser exercitado tecnicamente, mas sua obrigatoriedade por papel permanece bloqueada até D00-16.

## Critérios de aceite da implementação futura

- Login e logout funcionam apenas no alvo DEV/Preview e com conta sintética explicitamente provisionada.
- Signup público continua desativado; não existe conta padrão ou bootstrap aberto.
- Rotas protegidas negam sessão ausente, inválida, expirada ou conta inativa; permissões ausentes são negadas.
- Páginas personalizadas e respostas de autenticação são renderizadas por requisição e marcadas `private, no-store`; um teste com sessão sintética confirma que resposta privada nunca é reutilizada de cache compartilhado.
- Operações comuns usam chave publicável e políticas RLS; nenhuma chave `service_role`/`sb_secret_` entra no bundle cliente, logs ou variáveis `NEXT_PUBLIC_`. Qualquer uso administrativo futuro fica fora do caminho de negócio e isolado em control plane com controles aprovados.
- Refresh de sessão atualiza cookies na resposta e respostas de autenticação não são armazenadas em cache.
- Recuperação não enumera contas; links têm origem de retorno restrita e são resistentes a replay conforme capacidades do provedor.
- Throttling e falhas do Supabase Auth não revelam se a conta existe; limites atuais são rechecados antes da release. Preview DEV fica protegido por SSO. Production exige controle de abuso durável antes de expor endpoints Auth.
- Callback PKCE nunca é renderizado como página nem registrado pela aplicação; responde com redirect imediato para caminho limpo e headers anti-cache/no-referrer. Antes de Production, a equipe verifica quem acessa logs Vercel e por quanto tempo, pois a plataforma expõe campos de Search Params.
- Recuperação remota não envia email até existir caixa de teste controlada, destinatário explicitamente aprovado e rota SMTP; sem isso, somente mocks locais cobrem a resposta e não enumeração.
- MFA privilegiada é verificada no servidor antes de qualquer operação privilegiada; recuperação não contorna essa exigência.
- Testes cobrem sucesso, negação, concorrência/retry do bootstrap, erros de cookie, sessão expirada, MFA e recuperação; nenhuma credencial ou token aparece em logs.
- Verificação ponta a ponta em Preview usa somente DEV; Production permanece sem deployment e sem configuração Supabase aprovada.

## Referências técnicas verificadas em 2026-12-08

- [Supabase SSR para Next.js](https://supabase.com/docs/guides/auth/server-side): sessões em cookies; Proxy renova tokens antes dos componentes, e `setAll` encaminha cookies e cabeçalhos anti-cache. A documentação informa que `@supabase/ssr` ainda está em beta, portanto a versão deve permanecer fixa e suas notas de versão devem ser revisadas antes de upgrade.
- [Supabase Auth Admin `createUser`](https://supabase.com/docs/reference/javascript/auth-admin-createuser): operação exclusiva de servidor; a chave `service_role` nunca pode ser exposta no navegador. Isso não autoriza usá-la no app; seu uso em um control plane ainda depende da política institucional e revisão de isolamento.
- [Supabase Auth: escolha do método de verificação](https://supabase.com/docs/guides/auth/server-side/creating-a-client): selecionar verificação adequada de identidade antes de proteger rotas; não tratar leitura de sessão local como prova suficiente no servidor.
- [Guia avançado de SSR Auth](https://supabase.com/docs/guides/auth/server-side/advanced-guide): descreve o compartilhamento dos tokens via cookies na arquitetura SSR padrão, orienta `getUser()` quando a revogação remota importa e adverte para não reutilizar clients entre requisições. Este SIGS opta por fluxo server-only, sem client browser Auth.
- [Limites Auth Supabase](https://supabase.com/docs/guides/auth/rate-limits): limites de IP e e-mail são configuráveis e variam conforme projeto/provedor; o guia atual informa duas mensagens/hora no provedor de e-mail integrado e janela de 60 segundos para reset por usuário. Rechecagem necessária na release.
- [Runtime Logs Vercel](https://vercel.com/docs/logs/runtime): detalhes de log incluem os Search Params da requisição, e a retenção de logs varia conforme o plano; o callback deve tratar o código de query como dado sensível.
- O changelog consultado não apresentou quebra recente de Auth/SSR aplicável ao pacote fixado. Antes da implementação, conferir novamente versão instalada, release notes e docs.

## Rastreabilidade existente

| Requisito | Caso planejado | Estado atual |
|---|---|---|
| Recuperação sem enumeração, links seguros, efeito em sessões e recuperação MFA | TC047 | TODO; depende da política homologada em D00-16 |
| Sem signup/autoprovisionamento; convite restrito a destinatário e ator aprovados | TC048 | TODO; depende de D00-15/16 |
| Refresh SSR, propagação de cookies/cache headers, erros graváveis e CSP por ambiente | TC472 | TODO; depende de implementação 01C e gates aplicáveis |
| Bootstrap `SUPER_ADMIN` fechado, aprovado, nominal, atômico e com MFA | TC474 | TODO; depende dos gates institucionais 01C |

Os critérios acima ampliam os casos já planejados; a existência dos TCs não é evidência de execução nem de aprovação institucional.

## Fora de escopo

Cadastro público, importação de usuários reais, autorização de módulos operacionais, acesso clínico, grants entre unidades, criação de projeto Supabase, alterações remotas de banco/Auth e deploy de Production.

## Revisão do plano de implementação

O desenho técnico recebeu autorização do solicitante em 2026-12-08 para prosseguir somente em DEV/Preview com conta sintética sem privilégios. Essa aprovação não substitui D00-04/14/15/16/24, nem libera dados reais, usuários operacionais ou Production. O plano de implementação separado deve ser revisado antes de qualquer alteração de código.

## Aditivo técnico aprovado em 2026-12-08
A revisão da Task 3 mostrou que um cookie assinado, sem armazenamento compartilhado, não garante consumo único sob chamadas simultâneas. O escopo da 01C em Supabase DEV/Preview inclui uma única tabela técnica de grants de recuperação no schema privado, com RLS por usuário/sessão e funções SQL invoker estreitas para emitir/consumir atomicamente. Ela guarda apenas UUIDs e expiração, sem dados clínicos ou institucionais. Não usa service_role, não fica exposta diretamente pela Data API, e nunca será aplicada em Production. O envio de recuperação permanece desligado até haver destinatário, inbox e SMTP aprovados.
