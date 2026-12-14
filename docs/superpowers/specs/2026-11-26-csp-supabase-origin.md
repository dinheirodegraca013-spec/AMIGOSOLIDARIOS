# CSP — Origem Supabase por ambiente

## Problema

`connect-src` permite somente a própria origem e, em desenvolvimento, o WebSocket local do HMR. Isso bloqueia chamadas de Auth feitas pelo cliente Supabase no navegador quando a integração for habilitada.

## Decisão

- Não adicionar origens externas sem URL e chave que passem pela validação `readSupabasePublicConfig`.
- Vercel Preview (`VERCEL_ENV=preview`) pode incluir somente a origem HTTPS exata de um projeto de desenvolvimento hospedado e validado.
- O desenvolvimento local pode incluir a origem HTTPS exata de um projeto de desenvolvimento hospedado e validado ou o endpoint nativo local do Supabase CLI `http://127.0.0.1:<porta>`, com porta entre `20000–32767`. A exceção HTTP é exclusiva do alvo `development`; `localhost`, outros endereços de loopback, portas arbitrárias, Preview e produção continuam rejeitados.
- Somente no desenvolvimento local, `style-src-attr` e `style-src-elem` permitem estilos inline do overlay oficial do Next; Preview e produção mantêm política nonceada sem exceção inline. A decisão segue o escopo separado dessas diretivas na [CSP Level 3 do W3C](https://www.w3.org/TR/CSP3/#directive-style-src-attr).
- Produção não inclui a origem Supabase de desenvolvimento, mesmo se as variáveis estiverem preenchidas.
- Produção pode incluir somente a origem HTTPS exata do projeto Supabase de produção quando seu host estiver explicitamente confirmado; enquanto `PRODUCTION_PROJECT_HOST` estiver indefinido, a resolução e a CSP permanecem fechadas por padrão.
- `NODE_ENV=production` sozinho não prova que o processo está hospedado em Vercel Production. Sem `VERCEL_ENV=production` explícito, ou com marcadores inconsistentes/personalizados, o alvo fica `unclassified`: usa CSP restrita e não resolve qualquer origem Supabase. `VERCEL_ENV=preview` continua identificando Preview.
- Sem configuração, com projeto ainda não homologado ou com valores inválidos, manter `connect-src` sem origem externa. Não usar wildcard.
- O projeto Supabase hospedado de desenvolvimento permanece não confirmado (`DEVELOPMENT_PROJECT_HOST = null`). A stack nativa local é separada e não aprova nem expõe projeto hospedado.

## Aceite

**Estado:** allowlist local implementada; a origem HTTP de loopback só pode ser liberada após validar configuração e ambiente. O projeto dev hospedado continua não confirmado.

Testes unitários provam que a CSP conserva o padrão restrito, inclui origem HTTPS exata somente quando recebida de configuração validada, inclui loopback HTTP apenas para a stack nativa local validada em desenvolvimento, rejeita host/porta/path não aprovados e não adiciona origem de desenvolvimento em Preview ou produção. TC472 ainda deve provar a chamada browser real após a entrega de 01C.

## Fora de escopo

Não habilitar Auth, acessar Supabase remoto, alterar CSP de produção para incluir host de desenvolvimento, configurar variáveis Vercel ou implantar.
