# Arquitetura proposta — SIGS 2.1

**Estado (revalidado em 2026-12-11):** base técnica 01A e schema draft 01B foram implementados/verificados localmente; 01B ainda não está integrada à aplicação. Auth 01C está implementada para a conta sintética de DEV: Proxy renova sessão, rotas Auth operam por Supabase Auth e workspace/MFA/recovery são protegidos. A allowlist sintética só é aceita em DEV/Preview; os testes confirmam rejeição em Production e ambientes desconhecidos. O Supabase DEV `ephujmowttoqckmlizpm` está ativo, com 5 migrations remotas, uma tabela de recovery privada com RLS e zero linhas, nenhuma tabela de negócio em `public`, e 1 usuário Auth confirmado e ativo. Login/sessão/MFA/recovery E2E não foram homologados; cadastro público segue habilitado, então `/api/ready` retorna 503. Deployment Preview atual `dpl_7b1WcUPNfcnoGK8vcUHq2tchw1F2` está READY; Vercel continua `live=false`. Production não tem deployment ativo e exige Supabase separado.

## Stack e topologia

- Next.js + TypeScript + Tailwind para interface web responsiva.
- PostgreSQL via Supabase; Supabase Auth para identidade; RLS como camada obrigatória de autorização; Storage privado quando módulo homologado precisar de arquivos.
- Em 2026-12-05, o solicitante esclareceu que `ephujmowttoqckmlizpm` é o Supabase DEV para o Preview Vercel; Production exige projeto separado, ainda não aprovado. A stack Supabase local permanece como destino de desenvolvimento 01B porque a stack WSL não é acessível pela Vercel.
- O projeto DEV remoto não pode ser usado em Production. As tabelas 01B existem somente na stack local: uma raiz singleton, sem unidades, vínculos ou usuários Auth; RLS está habilitada sem policies e os papéis da API não têm grants nas tabelas. Nenhum fluxo de negócio acessa Supabase; `/api/ready` só faz probe GET de Auth health quando a configuração do ambiente é válida.
- Monólito modular; não introduzir microsserviços sem evidência operacional.
- Primeira versão atende uma instituição (uma raiz `organizations`) com várias unidades. Não implementar provisionamento, seleção de tenant ou roteamento entre instituições; escopo de unidade, papel, vínculo e finalidade continua obrigatório dentro da instituição única.
- A raiz única será protegida no banco por restrição de unicidade/checagem compatível com a chave primária aprovada, criada por migration versionada e seed único. Privilégios efetivos de `PUBLIC`, `anon` e `authenticated` não podem permitir escrita ampla; concessão de `UPDATE` será por coluna aprovada e sob RLS. Super Admin é papel da aplicação, sem privilégios de owner. `service_role` não pode executar operações de negócio como atalho à autorização. O desenho booleano candidato consta no DER e só vira SQL após revisão do schema.

## Camadas

1. Apresentação: páginas e componentes acessíveis; não decide autorização.
2. Aplicação: casos de uso, validação, autorização contextual e transações.
3. Domínio: entidades, estados válidos, regras e invariantes.
4. Infraestrutura: Postgres, Auth, Storage, mensageria e integração autorizada.
5. Segurança/observabilidade: RLS, auditoria, logs minimizados, métricas e tratamento de incidentes.

## Limites de módulo

Os 35 módulos e seus marcos constam em `docs/00-governanca/ROADMAP.md` e `docs/04-seguranca/MAPA_RBAC_RECURSOS_ACOES.md`. Módulos futuros podem compartilhar infraestrutura, não dados clínicos nem permissões implicitamente.

## Segurança de execução

- Cada request valida sessão, conta ativa, papel explícito, recurso/ação, unidade, setor/serviço, vínculo, finalidade e validade.
- UI, APIs/REST, RPC, SQL/RLS, views, relatórios e Storage implementam a mesma regra.
- Credenciais de serviço nunca são expostas no browser; segredos ficam fora do Git.
- Migrações SQL são versionadas e revisadas. Exclusões físicas, `service_role`, bypass RLS e mudanças de privilégio exigem revisão explícita.
- Auditoria registra metadados suficientes e não duplica conteúdo clínico.

## Consistência e operações

Usar transações para operações multi-registro, constraints para invariantes, idempotência para reenvios, versionamento para concorrência e eventos auditáveis para transições. Estados terminais não removem histórico.

## Incógnitas para ADR/Etapa 00

Região e plano de hospedagem; retenção e restauração; limites de carga; escolha de bibliotecas de formulário/validação; estratégia de jobs e notificações; MFA obrigatório por perfil; classificação de documentos; segregação de dados clínicos e key management. Não fixar SLO ou prazo de recuperação sem validação técnica e financeira.
