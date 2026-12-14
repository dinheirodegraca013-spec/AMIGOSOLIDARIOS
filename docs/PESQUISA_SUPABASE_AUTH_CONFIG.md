# Pesquisa: desabilitar cadastro no Supabase DEV

**Consultado em:** 9 de dezembro de 2026  
**Projeto-alvo:** `ephujmowttoqckmlizpm` (DEV)  
**Pergunta:** qual meio administrativo altera somente a configuração de cadastro público?

## Evidência atual

- O staging responde em `/api/ready` com Auth e REST alcançáveis, mas `publicSignupPolicy: enabled`.
- `supabase/config.jsonc` local já define `auth.enable_signup: false`; isso não comprova nem altera o projeto hospedado.
- Não há executável `supabase`, `SUPABASE_ACCESS_TOKEN` nem token de Management API no ambiente local. Os conectores disponíveis não oferecem gravação da configuração Auth.

## Opções verificadas

| Opção | Evidência | Decisão |
|---|---|---|
| Management API oficial | `PATCH /v1/projects/{ref}/config/auth`; aceita `disable_signup` boolean. A documentação exige escopo OAuth `auth:write` e, para token de escopo fino, `auth_config_write` e `project_admin_write`. | **RECOMENDADA** quando houver credencial administrativa limitada ao projeto DEV. Alterar somente `disable_signup: true` e verificar `/auth/v1/settings` e `/api/ready`. |
| `supabase config push` | A issue pública `supabase/cli#7055` descreve versão/configuração em que `auth.email.enable_signup = false` também desativa o provedor de e-mail, impedindo login. O comando pode sincronizar várias configurações locais de uma vez. | **NÃO RECOMENDADA para este ajuste** sem revisão do mapeamento da versão atual; risco de alterar comportamento além do cadastro. Nenhuma CLI foi instalada ou executada. |

## Próximo passo e aceite

O ajuste remoto permanece pendente porque não existe uma ferramenta de escrita ou token autorizado disponível nesta sessão. Quando houver acesso administrativo seguro, enviar somente `disable_signup: true` ao endpoint oficial para o projeto DEV, reler `/auth/v1/settings`, confirmar `/api/ready` HTTP 200 e testar login com a conta sintética aprovada. Não enviar token por chat, não usar service-role e não aplicar em Production.

**Custo e integração:** pesquisa somente leitura; não houve chamada de escrita, custo ou instalação. A documentação consultada não detalha eventual cobrança associada ao uso da Management API.

## Fontes primárias

- [Supabase Management API — Update auth service config](https://supabase.com/docs/reference/api/v1-update-auth-service-config) — endpoint, campo `disable_signup` e escopos requeridos.
- [Supabase CLI issue #7055](https://github.com/supabase/cli/issues/7055) — risco relatado no `config push`; versão atual e correção ainda precisam ser confirmadas antes de usar esse caminho.

## Rate limit Auth por IP — pesquisa complementar (12 de dezembro de 2026)

O login SSR executa a chamada a Supabase Auth pelo servidor Vercel. Os limites por IP podem então agrupar usuários no IP de saída da função. A documentação atual da Vercel fornece `x-vercel-forwarded-for` como IP que a plataforma observa; quando existe um proxy antes da Vercel, esse endereço pode ser o IP do proxy. A Vercel informa que encaminhamento de IP customizado exige Trusted Proxy Enterprise.

O Supabase oferece encaminhamento nativo por `Sb-Forwarded-For`: é necessário habilitar `security_sb_forwarded_for_enabled` no projeto e as chamadas devem usar uma chave `sb_secret_`. O `@supabase/ssr` pode enviar esse cabeçalho em `global.headers`, conforme a documentação oficial. Isso é uma alternativa nativa ao rate limiter externo, mas adiciona um segredo privilegiado às chamadas Auth e tratamento de IP ao fluxo.

**Decisão pendente:** o plano 01C aprovado exclui explicitamente a chave secreta e o encaminhamento de IP. Não adicionar chave, variável Vercel ou configuração remota sem aprovação de ampliação do escopo DEV/Preview, revisão de segurança e definição de retenção/minimização do IP. Nenhuma chave foi acessada e nenhuma configuração foi alterada nesta pesquisa.

**Revisão de arquitetura:** `readSupabasePublicConfig()` rejeita chaves privilegiadas e é compartilhado com código browser. Não substituir a chave pública nessa configuração. Se autorizado, a implementação precisa separar um cliente exclusivamente server-side, manter o browser apenas com publishable key, validar que o IP vem do cabeçalho confiável da Vercel e testar que a secret nunca entra em bundle/resposta/log. O plano também deve limitar quais chamadas Auth recebem o cabeçalho e como responder se a chave ou o encaminhamento estiver ausente.

### Fontes primárias consultadas

- [Vercel — Request Headers](https://vercel.com/docs/headers/request-headers) — cabeçalhos de IP e Trusted Proxy.
- [Supabase — Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits) — limites e condições de encaminhamento por IP.
- [Supabase — Forward end-user IP addresses](https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding) — opção de projeto, chave `sb_secret_` e cabeçalho `Sb-Forwarded-For`.
## Proteção contra senhas vazadas (2026-12-13)

Consulta atual ao projeto confirma `ACTIVE_HEALTHY`; à organização `amigosolidarios`, plano `free` (`tier_free`). A documentação oficial de [segurança de senhas](https://supabase.com/docs/guides/auth/password-security) diz que a proteção via HaveIBeenPwned está disponível no Pro ou superior; a [tabela de preços](https://supabase.com/pricing) marca o recurso como não incluído no Free. Portanto, o alerta do Advisor não pode ser corrigido na configuração atual do plano. A configuração local exige senha mínima de 12 caracteres e letras maiúsculas/minúsculas, números e símbolos; isso não altera Auth hospedado nem substitui checagem de senha vazada. Não foi feito upgrade, alteração de cobrança ou mudança de configuração remota. Ativar esse controle exige decisão explícita de custo/plano e posterior configuração segura do DEV; avaliar Production em decisão separada.