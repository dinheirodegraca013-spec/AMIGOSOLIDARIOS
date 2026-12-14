# CSP Supabase Origin Allowlist Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permitir chamadas browser apenas para a origem Supabase dev validada em local/preview, mantendo produção e configuração ausente sem origem externa.

**Architecture:** Classificar o deployment com precedência para `VERCEL_ENV=production`, resolver a URL somente via `readSupabasePublicConfig` em local/preview, e passá-la ao construtor CSP. O solicitante escolheu a stack local para 01B em D00-23; `DEVELOPMENT_PROJECT_HOST` permanece nulo até aprovação separada de uma integração Supabase hospedada.

**Tech Stack:** Next.js 16 Proxy, TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-26-csp-supabase-origin.md`

## Global Constraints

- Não permitir origem externa sem configuração Supabase validada.
- Preview e desenvolvimento local podem usar somente o host dev aprovado.
- `VERCEL_ENV=production` sempre bloqueia a origem dev, mesmo com `NODE_ENV=development`.
- `NODE_ENV=production` sem `VERCEL_ENV` explícito e combinações inconsistentes/customizadas são `unclassified`; usam CSP restrita e não resolvem origem Supabase. Somente `VERCEL_ENV=production` identifica Production.
- Sem wildcard e sem alteração remota/Vercel.

## Review Focus

- URL incompleta ou chave ausente não amplia `connect-src`.
- URL/chave de projeto de produção ou host não aprovado não amplia `connect-src`.
- Produção com variáveis de desenvolvimento preenchidas permanece sem essa origem.
- URL com credenciais, porta, path, query, fragmento ou protocolo não HTTPS não é aceita como origem CSP.
- HMR permanece limitado a `ws://127.0.0.1:*` somente em desenvolvimento.

## Files and Responsibilities

- `src/lib/security/csp.ts`: classificar alvo e compor `connect-src` com origem HTTPS opcional.
- `src/lib/supabase/config.ts`: resolver a origem somente quando configuração completa passar no validador e o alvo não for produção.
- `src/proxy.ts`: passar ambiente de deployment e a origem resolvida ao CSP.
- `src/lib/security/csp.test.ts` e `src/lib/supabase/config.test.ts`: provar comportamento por ambiente, validação e allowlist.
- `docs/00-governanca/PARTE_01_M01.md`, `BACKLOG.md`, `AUDITORIA_DOCUMENTAL.md`: registrar evidência sem declarar integração Supabase ativa.

## Interfaces

- Task 1 adds `CspDeploymentTarget`, `getCspDeploymentTarget(nodeEnv, vercelEnv)`, and changes `buildCspHeader` to `(nonce, target, supabaseOrigin?)`.
- Task 2 uses `CspDeploymentTarget` from Task 1 and adds `readSupabaseConnectOrigin(environment, target)`; it calls the existing configuration validator and returns `undefined` on production or invalid/unconfirmed configuration.
- Task 3 passes those outputs through the Proxy. Task 2 depends on Task 1; Task 3 depends on Tasks 1 and 2.

## Tasks

### Task 1: CSP environment/source contract (TDD)

- [x] Add failing tests for deployment target mapping: explicit Vercel production/preview, local development, unclassified production-mode local process, inconsistent markers and custom environments.
- [x] Add failing tests for exact HTTPS origin inclusion in dev/preview, exclusion in production, rejection of malformed/non-HTTPS input, and unchanged no-origin/HMR behavior.
- [x] Run `npm test -- src/lib/security/csp.test.ts`.
- Expected: intended assertions fail; no module-resolution/setup errors.
- [x] Implement target mapping and safe optional origin composition in `src/lib/security/csp.ts`.
- [x] Re-run focused CSP tests.
- Expected: all focused CSP tests pass; wildcard or invalid URL is never emitted.

### Task 2: validated configuration source (TDD)

- [x] Add failing tests that production never resolves a development origin and missing/unconfirmed/invalid config returns `undefined` for dev/preview.
- [x] Run `npm test -- src/lib/supabase/config.test.ts`.
- Expected: tests fail because the resolver contract is absent.
- [x] Implement `readSupabaseConnectOrigin(environment, target)` using only `readSupabasePublicConfig`; do not add another hostname allowlist.
- [x] Re-run focused configuration tests.
- Expected: tests pass and current `DEVELOPMENT_PROJECT_HOST = null` still prevents every external origin.

### Task 3: Proxy integration and verification

- [x] Pass the target and validated optional origin from `src/proxy.ts`; production and unknown targets do not resolve it.
- [x] Run focused Proxy/CSP/config/readiness tests (60/60); full `npm test` (108/108), typecheck, lint, build and `git diff --check` pass.
- Expected: all commands exit 0; no remote request or new environment variable is required.
- [x] Confirm the current null host emits no external source; update governance/audit evidence and keep Auth/01C pending.
