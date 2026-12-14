# Workspace pós-login — plano de implementação

**Objetivo:** mostrar à conta técnica autenticada o estado real de segurança e explicar por que os módulos institucionais ainda estão fechados.

**Arquitetura:** manter a autorização no Server Component existente; renderizar somente estados derivados do usuário allowlisted e do AAL do Supabase. Não mostrar email, papel de metadata, dados inventados ou conceder permissões.

**Stack:** Next.js App Router, React, TypeScript, Tailwind já existentes.

**Limites:** preservar redirects, allowlist sintética, MFA, RLS/RBAC fechado, `private, no-store` e Production bloqueada.

## Tarefas

1. Em `src/app/workspace/page.test.ts`, escrever teste que falhe quando uma sessão AAL2 não identifica o estado de MFA verificado na página.
2. Em `src/app/workspace/page.tsx`, renderizar um resumo acessível de sessão/MFA e do estado de acesso institucional; manter email e claims de papel fora do HTML.
3. Executar teste focado e revisar diff; depois atualizar o checklist existente com evidência e limites.

## Aceite

- Visitante continua redirecionado; usuário fora da allowlist e Production continuam negados.
- AAL1 sem fator continua vendo ação de configuração; AAL1 com fator obrigatório continua redirecionado ao desafio; AAL2 vê MFA confirmado.
- A página não revela email nem eleva papel com `user_metadata`.
