# SIGS 01C DEV Auth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` to implement this plan task-by-task, with independent review after each task and a final whole-plan review.

**Goal:** Integrate login, logout, password recovery, SSR sessions, and synthetic-account TOTP checks with the approved Supabase DEV project and Vercel Preview, without granting business permissions or touching Production.

**Architecture:** All Auth mutations and session reads run through same-origin Next.js Route Handlers/Server Components using a fresh `@supabase/ssr` server client per request. This implementation is server-only: browser code never reads Supabase session cookies or calls Auth directly, so session cookies may be `HttpOnly`; if a browser Supabase client is introduced later, revisit that cookie choice first. Cookies are secure on HTTPS, SameSite=Lax, and response-aware; the Proxy refreshes claims and forwards cookies plus cache headers. The public login page never receives tokens in JSON/HTML or a service key. A synthetic account can verify the flow but receives no business role.

**Tech Stack:** Next.js 16.4.6 App Router, React 19, TypeScript, `@supabase/ssr` 0.12.7 (pinned), Vitest, Supabase Auth DEV, Vercel Preview.

**Spec:** `docs/superpowers/specs/2026-12-08-sigs-auth-01c-dev-proposta.md`

## Global Constraints

- Use only Supabase project `ephujmowttoqckmlizpm` as DEV and Vercel `amigosolidariosofc` Preview.
- Use only synthetic account data; do not create public signup or send email to an unapproved recipient.
- Do not invoke remote password-recovery for an existing account until a controlled test inbox, recipient approval, and delivery path are confirmed. Until then, prove enumeration/throttling behavior with Auth mocks; never send recovery email to a placeholder or unapproved address.
- Do not create or promote any Production deployment or alias; leave existing Vercel domain assignments unchanged. Production Supabase remains unselected.
- Do not create a real or privileged `SUPER_ADMIN`; D00-14/15/16 and D00-24 remain institutional gates.
- Never use `user_metadata`, client state, or title hierarchy for authorization; no business permission is granted by this plan.
- Never put `service_role`/`sb_secret_` keys in browser code, `NEXT_PUBLIC_` variables, logs, or ordinary business requests.
- Never write directly to `auth.users`; synthetic-account creation must use the authenticated Supabase Admin UI or another supported provider mechanism.
- Keep `@supabase/ssr` fixed at 0.12.7; review release notes before any upgrade.
- Local pgTAP is available when the WSL Supabase stack is healthy; the latest recorded run passed 122/122 on 2026-12-09. If WSL or the database container is unavailable during later SQL work, stop and record pgTAP as blocked; do not treat older results as verification of changed SQL.
- Preserve all staged and unstaged work already in this feature worktree; do not reset, commit, push or change branches as part of this plan.
- After each task passes its focused verification and independent review, update the checklist and backlog with that task's implementation, test evidence, failures, and remaining work before starting the next task. Keep implementation, test, Preview, and Production status distinct; never mark a function complete based only on code existing.

## Review Focus

1. **Wrong environment/redirect host:** reject Production and arbitrary hosts; cover each target and open-redirect attempt in `src/lib/auth/redirects.test.ts`.
2. **Cookie refresh and shared-cache leakage:** each request gets a fresh client; assert cookie attributes (`HttpOnly`, `Secure` on HTTPS, `SameSite=Lax`, `Path=/`, no `Domain`), that cookies and all Supabase cache headers reach the response, and that authenticated/auth responses are `private, no-store` in `src/proxy.test.ts` and `src/lib/supabase/server.test.ts`. Proxy `getClaims()` verifies JWT signature/expiry; the protected workspace also calls `getUser()` against Auth and fails closed on provider rejection so revoked/deleted sessions are not accepted based only on an unexpired JWT.
3. **Credential leakage/CSRF:** sign-in accepts same-origin POST only, never puts credentials in a URL, and returns no tokens; cover origin mismatch and serialized URL behavior in route and login-form tests.
4. **Recovery enumeration/replay/abuse:** existing and nonexistent addresses have the same public response, including provider throttling/failure; callback accepts one-time Supabase codes only and internal paths only; cover token, redirect, expiry, replay and 429 failures. Never log raw callback URLs, query strings, PKCE codes, token hashes, or credentials. The callback immediately exchanges the code and redirects to an internal clean URL with `Cache-Control: private, no-store` and `Referrer-Policy: no-referrer`; it renders no HTML. Vercel Runtime Logs expose request search parameters, so treat the PKCE code as potentially visible to project log readers. DEV is SSO-restricted; before Production, verify log access/retention and document the residual exposure. In DEV, rely on Supabase Auth's configured limits and Preview SSO; do not trust Vercel process memory as a shared rate limiter. Before Production, require an approved durable edge/distributed abuse limit. Do not forward end-user IP through `Sb-Forwarded-For`: Supabase requires a secret API key for that feature, which this plan excludes.
5. **MFA confused-deputy:** TOTP completion proves only the synthetic user’s AAL2 and confers no app permission; cover incomplete challenge, invalid code, stale AAL1 and post-enrollment refresh.

---

### Task 1: Refresh SSR sessions safely

**Files:**
- Modify: `src/proxy.ts`
- Modify: `src/proxy.test.ts`
- Create: `src/lib/supabase/proxy.ts` and `.test.ts`
- Modify: `src/lib/supabase/server.ts`
- Modify: `src/lib/supabase/server.test.ts`

**Interfaces:**
- Keep `createSupabaseServerComponentClient()` read-only and request-scoped.
- Add a Proxy-specific client factory in `src/lib/supabase/proxy.ts`; do not import `next/headers` Server Component helpers into `src/proxy.ts`.
- Add `createSupabaseRouteHandlerClient(request: NextRequest, response: NextResponse)`; it must read request cookies, write response cookies, and apply every header provided to `setAll`.
- Add a shared cookie policy: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` for HTTPS deployments; no `Domain` override.

- [x] **Step 1: Add failing tests** for Proxy refresh, changed request+response cookies and required attributes, anti-cache headers, fresh nonce per request, no configured Supabase fail-closed behavior, and Route Handler write errors.
- [x] **Step 2: Run focused RED:** `npm test -- src/proxy.test.ts src/lib/supabase/proxy.test.ts src/lib/supabase/server.test.ts`; expected failures identify missing refresh/client behavior.
- [x] **Step 3: Implement request-scoped Proxy refresh with `auth.getClaims()`**; update request cookies before rendering and response cookies/headers after refresh; preserve the existing CSP nonce and deployment-target checks.
- [x] **Step 4: Implement the response-aware Route Handler client** and cookie policy; do not swallow cookie-write failures.
- [x] **Step 5: Run focused GREEN** with the same command; confirm all new cases pass.

### Task 2: Same-origin login, logout, and a no-role landing state

**Files:**
- Create: `src/lib/auth/redirects.ts`
- Create: `src/lib/auth/redirects.test.ts`
- Create: `src/app/api/auth/sign-in/route.ts` and `.test.ts`
- Create: `src/app/api/auth/sign-out/route.ts` and `.test.ts`
- Create: `src/app/workspace/page.tsx` and `.test.ts`
- Modify: `src/app/login-form.tsx`
- Modify: `src/app/login-form.test.ts`
- Modify: `src/lib/supabase/server-callsite-guard.ts` and its tests only if needed for the new approved Route Handler factory.

**Interfaces:**
- `getAuthRedirectOrigin(target: CspDeploymentTarget, environment: Record<string, string | undefined>): string` returns only the local origin `http://127.0.0.1:3000` or HTTPS Vercel `VERCEL_URL` matching `amigosolidariosofc-*-dinheirodegraca013-specs-projects.vercel.app`; `production` and unclassified targets fail closed.
- `POST /api/auth/sign-in` accepts JSON `{ email, password }`, enforces same-origin, calls `signInWithPassword`, stores session cookies, and returns generic JSON without tokens.
- The browser calls only these same-origin handlers with `fetch`; do not import or call `createSupabaseBrowserClient()` from application UI. Keep the browser factory unused by production app code while cookies are `HttpOnly`.
- `POST /api/auth/sign-out` revokes only the current session (`scope: "local"`) and clears cookies, with `private, no-store` headers.
- `/workspace` calls `auth.getUser()` server-side to confirm identity with Auth; until RBAC is approved, it shows an explicit “conta autenticada, acesso institucional ainda não concedido” state and no operational data. Do not add a custom active/inactive business flag without an approved data model.

- [x] **Step 1: Add failing tests** for valid/invalid input, cross-origin POST, generic credential errors, no session/token in response JSON, no GET credential serialization, correct same-origin redirect origin, unauthenticated workspace redirect, `getUser()` failure/invalidated session, and authenticated no-role deny state.
- [x] **Step 2: Run focused RED** for the new Route Handler, redirects, and form tests; expected failures must be behavioral, not import/typing errors.
- [x] **Step 3: Implement the redirect resolver and Route Handlers** with the Task 1 client; no signup endpoint and no privileged key.
- [x] **Step 4: Connect the existing login form** to the same-origin POST flow, preserving its accessibility and mobile behavior; add pending/error/success/logout states.
- [x] **Step 5: Add the server-verified workspace gate**; do not inspect user-editable metadata or infer any role.
- [x] **Step 6: Run focused GREEN:** `npm test -- src/app/login-form.test.ts src/lib/auth/redirects.test.ts src/app/api/auth/sign-in/route.test.ts src/app/api/auth/sign-out/route.test.ts src/app/workspace/page.test.ts`.

### Task 3: Password recovery and password update

**Files:**
- Create: `src/app/api/auth/recover/route.ts` and `.test.ts`
- Create: `src/app/auth/callback/route.ts` and `.test.ts`
- Create: `src/app/api/auth/update-password/route.ts` and `.test.ts`
- Create: `src/app/update-password/page.tsx` and `.test.ts`
- Modify: `src/app/login-form.tsx` and `src/app/login-form.test.ts`
- Modify: `src/lib/auth/redirects.ts` and tests.
- Modify: `src/lib/auth/recovery.ts`
- Existing DEV migration: `supabase/migrations/20261209002056_sigs_recovery_grants.sql`
- Create: `supabase/tests/database/sigs_auth_recovery_grants.test.sql`

**Interfaces:**
- `POST /api/auth/recover` accepts `{ email }`, calls `resetPasswordForEmail` with the approved callback origin, and returns the same public response for existing and nonexistent users.
- `GET /auth/callback` accepts only Supabase PKCE `code` or recovery `token_hash`/type; `next` must be an internal allowlisted path.
- Callback performs code exchange server-side, immediately redirects to a clean internal path, emits no HTML and sets `private, no-store` plus `Referrer-Policy: no-referrer`; never log its full URL. PKCE code is single-use and requires the verifier cookie, but Vercel Runtime Logs expose search-parameter metadata, so log-reader access/retention must be checked before Production.
- `POST /api/auth/update-password` requires a valid recovery session and valid password policy, updates only the authenticated account, and clears recovery-only UI state.

- [x] **Step 1: Add failing tests** for enumeration-safe response equality on success and provider errors/429, missing/expired/replayed code, invalid `type`, external `next`, invalid recovery session, and success with a synthetic session.
- [x] **Step 1a: Add callback privacy tests** that assert immediate 303 to a clean internal path, no code/token in response body or Location, `private, no-store`, `Referrer-Policy: no-referrer`, and no application logging of the request URL.
- [x] **Step 2: Run focused RED** for recovery and callback tests.
- [x] **Step 3: Implement recovery request, callback exchange and password update**; do not log email, password, code, token hash, or provider error detail.
- [x] **Step 3a: Add an atomic one-time recovery grant in private schema** with RLS bound to authenticated `sub`/`session_id`; only the signed callback may issue it. The update endpoint must atomically claim `active → claimed` before changing the password; do not add a release/reopen RPC because it could reintroduce concurrency. After a claimed attempt fails or becomes uncertain, require a new recovery link. Grant only the authenticated role access through narrowly scoped `SECURITY INVOKER` functions in `public`; never use `service_role` or expose the grant table through the Data API. Add rollback-safe SQL policy tests. **Verified:** 28/28 pgTAP assertions passed with `finish(true)` in a rollback-only transaction on Supabase DEV. The migration was then applied to DEV after independent review.
- [x] **Step 3b: Bind recovery to the approved synthetic account.** RED reproduced issuance of a recovery grant for another Auth user that shared the configured email. The callback checks the exact `SIGS_DEV_AUTH_TEST_USER_ID`, password update rechecks it before claiming the grant, and recovery initiation is disabled unless a valid synthetic user UUID is configured. Tests cover a different user and missing/invalid allowlists. Full suite: 326/326; typecheck, lint (0 errors; 15 informational suggestions), build and `git diff --check` passed. No GitHub push occurred; inclusion of this exact revision in Preview is unverified.
- [x] **Step 4: Connect the existing visual recovery mode** to the route and add the update-password screen; always use the same generic public response for success, unknown account, and provider throttling/failure, and never claim an email was sent when Auth rejects the request. Remote calls that could deliver mail remain disabled until the controlled recipient and SMTP path are approved; local tests use Auth mocks.
- [x] **Step 5: Run focused GREEN:** `npm exec vitest run src/app/api/auth/recover/route.test.ts src/app/auth/callback/route.test.ts src/app/api/auth/update-password/route.test.ts src/app/update-password/update-password-form.test.ts`.

### Task 4: TOTP enrollment and challenge for synthetic DEV verification

**Files:**
- Create: `src/app/api/auth/mfa/enroll/route.ts` and `.test.ts`
- Create: `src/app/api/auth/mfa/challenge/route.ts` and `.test.ts`
- Create: `src/app/mfa/page.tsx` and `.test.ts`
- Create: `src/lib/auth/mfa.ts` and `.test.ts`

**Interfaces:**
- `beginTotpEnrollment()` starts TOTP enrollment for the current authenticated account and returns display material only to that account over TLS.
- `verifyTotpChallenge(factorId, code)` performs challenge+verify and refreshes the session before returning success.
- TOTP enrollment/challenge may be exercised with the synthetic DEV account. No app role or business operation is granted; mandatory MFA by role remains gated by D00-16.

- [x] **Step 1: Add failing tests** for factor ownership, invalid/expired challenge, AAL1→AAL2 refresh, already-enrolled behavior, and proof that MFA success does not grant a role.
- [x] **Step 2: Run focused RED** for the MFA unit and Route Handler tests.
- [x] **Step 3: Implement the minimal TOTP handlers and page** using Supabase Auth MFA APIs; do not store TOTP secrets in the application database or logs, and return enrollment material only with `private, no-store`.
- [x] **Step 4: Run focused GREEN** for MFA and session tests.
- [x] **Step 5: Prevent abandoned enrollment accumulation.** Before creating a new factor, remove only the authenticated synthetic user's unverified TOTP factors; stop fail-closed if cleanup fails. Verified factors and non-TOTP factors are untouched. RED reproduced missing cleanup and ignored errors; GREEN: 26/26 MFA tests, 297/297 full suite, typecheck, focused Biome, and `git diff --check` passed. Supabase documents that `unenroll` removes factors and requires AAL2 only for verified factors ([reference](https://supabase.com/docs/reference/javascript/auth-mfa-unenroll)).
- [x] **Step 6: Enforce the TOTP step-up on workspace entry.** After authenticating the approved synthetic user, require Supabase's assurance result; redirect `aal1 → aal2` sessions to `/mfa`, allow sessions that do not need step-up, and fail closed on Auth errors or unknown levels. RED reproduced direct workspace access at `aal1`; GREEN: full suite 301/301 and production build contains `/mfa` and `/workspace`. No role mapping or Production changes.

### Task 5: Preview configuration and synthetic-account verification

**Files:**
- Modify: `.env.example` if an explicit nonsecret auth redirect setting is required.
- Create: `src/lib/auth/synthetic-user.ts` and `.test.ts`
- Modify: `src/app/api/auth/sign-in/route.ts` and `.test.ts`
- Modify: `src/app/workspace/page.tsx` and `.test.ts`
- Modify: `src/lib/auth/mfa.ts` and `.test.ts`
- Modify: `docs/00-governanca/CHECKLIST_EXECUCAO.md`
- Modify: `docs/00-governanca/BACKLOG.md`
- No SQL migration or direct `auth.users` write is in this task.

- [x] **Step 1: Add failing configuration tests** for local/Preview callback origins, wildcard or exact redirect acceptance, and Production fail-closed behavior.
- [x] **Step 2: Create one email-confirmed synthetic account using the supported Supabase DEV Dashboard flow.** User reports creating the account. Read-only aggregate verification on 2026-12-11 found exactly one Auth user, email confirmed, not banned, created within the last 24 hours. No email, password, or user ID was exposed in the report. No SQL write, invite, or role assignment was performed.
- [x] **Step 2a: Restrict the approved Auth flow to that account.** Added a server-only `SIGS_DEV_AUTH_TEST_USER_ID` UUID allowlist; missing/malformed values fail closed. Sign-in rejects another Auth user without forwarding cookies, and workspace/TOTP enforce the same identity. Independent review found Auth errors after cookie staging could still forward unconfirmed cookies; the route now discards the cookie buffer on 401/503, with RED→GREEN regression coverage. Final verification: sign-in 20/20, full suite 294/294, typecheck, focused Biome, and `git diff --check` passed. Real DEV/Preview verification remains pending. No business role granted.
- [ ] **Step 3: Add only the DEV Auth redirect allowlist entries** needed for local `http://127.0.0.1:3000/**` and Preview `https://amigosolidariosofc-*-dinheirodegraca013-specs-projects.vercel.app/**`; keep Production URL configuration unset.
- [x] **Step 3a: Set `SIGS_DEV_AUTH_TEST_USER_ID` in Vercel Preview only** after account creation. On 2026-12-11 the variable was added as sensitive, with target `preview` only; its value was not read back. It has not been added to Production. Preview `dpl_WQz4eDLwJK1W7HzStJjr8P2hiajm` was built afterward and the root renders with sign-in configured; this proves deployment/config presence, not an authenticated session.
- [ ] **Step 4: Verify synthetic login, refresh, logout, and TOTP enrollment/challenge** in DEV/Preview. Before any TOTP enrollment/verification, read whether the project has `mfa_factor_enrolled` security notification enabled; if enabled, require a controlled inbox and approved recipient, otherwise do not trigger it. Supabase sends security notification emails only when the corresponding project setting is enabled ([Auth email templates](https://supabase.com/docs/guides/auth/auth-email-templates)). Test recovery response/equality with Auth mocks until a controlled inbox, approved recipient, and SMTP path are available; do not trigger remote email delivery before that gate.

**Validação parcial em 12/12/2026:** login real e logout passaram pela tela local conectada ao Supabase DEV (`POST /api/auth/sign-in` 200; `/workspace` exibiu “acesso institucional ainda não concedido”; `POST /api/auth/sign-out` 200). A sessão foi encerrada. Ainda não foi verificado refresh, autenticação na Preview, MFA ou recuperação; Step 4 permanece desmarcado. **Ruling:** este smoke comprova somente autenticação da conta allowlisted sem privilégio, não homologação de Preview nem autorização institucional; manter RBAC fechado evita converter credencial em papel.
- [x] **Step 4a: Record current Auth rate limits and email constraints (verified 2026-12-09).** Supabase's built-in email provider sends only to members of the Supabase organization and is limited to 2 emails/hour per project; sending to another controlled inbox requires custom SMTP or a Send Email hook. Password recovery is limited to one request per user per 60 seconds; signup/recover/resend share an IP limit of 30 requests per 5 minutes; token endpoints default to 150/5 minutes; verification defaults to 30/5 minutes; MFA challenge/verify is 15 requests per minute per IP and non-customizable. Buckets may burst to 30 requests. **Inference for this app:** server-side Auth calls share Vercel's egress IP unless `Sb-Forwarded-For` is enabled, so the default IP bucket can be shared among Preview users. Supabase requires a secret API key plus explicit enablement for forwarding; this plan does not add such a key or enable forwarding. Preview SSO plus provider limits are for synthetic DEV tests only; Production requires an institution-approved durable edge/distributed rate limit. Recheck provider limits before release. Sources: [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits), [test Auth flows](https://supabase.com/docs/guides/auth/testing-auth-flows), [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).
- [ ] **Step 5: Deploy only to Vercel Preview** after local code checks pass; verify `/`, `/api/ready`, Auth login/session behavior, CSP/nonces, private no-store response headers, and that the authenticated page is never a shared-cache HIT. **Previous Preview checks, 2026-12-09:** deployment `dpl_GdhDcPn9UfzB6ASb7PE99j76LNMS` READY; `/api/ready` returned 503 with `publicSignupPolicy=enabled`, matching the DEV Auth configuration. Anonymous checks showed a redirect signal from `/workspace` and `/update-password`; visual navigation and authenticated cache behavior were not proven. **Earlier Preview snapshot, 2026-12-09:** deployment `dpl_75yQbcmHzkQDTrouYYMhy3bWJZHp` was READY at target `staging` after Vercel completed the Next build. The build output classified server-rendered routes; anonymous fetches of `/mfa` and `/workspace` include a Next redirect signal to `/` and no MFA setup button. `/api/ready` still returns 503 because DEV public signup is enabled. This closes the local/Preview anonymous MFA page guard, but browser navigation is not visually confirmed. Login/session, recovery email, TOTP enrollment/challenge, POST headers, CSP nonce checks on this newest deployment, and authenticated-cache isolation remain open until a controlled synthetic account/inbox is available. The deployment used uploaded working-tree source files; no GitHub push, Production deployment, or Production setting change occurred.
- **Revalidation 2026-12-13:** `open_deployments` identifies the direct upload `dpl_BM1HaoFC7VzQvooWnXsFc8Fhs9Fc` as Preview READY; `get_deployment` reports `target=null` and no alias, project `live=false`. Public anonymous access is redirected by SSO. Through the authenticated Vercel connector, `/` rendered the login, `/api/health` returned 200, `/api/ready` returned 503 because `publicSignupPolicy=enabled`, and unauthenticated `/workspace`, `/mfa`, `/update-password` returned `private, no-store`, CSP, and an internal 307 redirect signal with no session content. This verifies Preview deployment and anonymous guards only; authenticated login/session, Auth redirect settings, MFA notification setting, and authenticated-cache behavior remain open. Supabase Production and Vercel Production were not changed.

**Recheck after publishing the missing-account login notice, 2026-12-09:** deployment `dpl_47dNznyaYzS9FHwCRA2mnTidiJRc` is READY on `staging`. Authenticated Vercel fetch of `/` returned HTTP 200 and showed the synthetic-account notice with login/recovery controls disabled. `/api/ready` remains HTTP 503 because public signup is enabled. No login, email, MFA or browser interaction was performed. Step 5 remains open for Auth-session smoke tests, browser navigation, CSP/POST-header checks and authenticated-cache isolation; Production remains untouched.

**Stable staging alias origin fix, 2026-12-09:** Vercel documents `VERCEL_URL` as the generated deployment hostname; this project also serves the login through the stable alias `amigosolidariosofc-dinheirodegraca013-specs-projects.vercel.app`. `isAllowedAuthPost()` previously accepted only `VERCEL_URL`, so same-origin POSTs from the link in the checklist would be rejected. A regression test reproduced the rejection. The allowlist now accepts the exact generated deployment origin and this exact stable staging alias, while rejecting a lookalike alias. `npm test`: 28 files, 329/329; lint 0 errors/15 informational suggestions; typecheck and build passed. Deployment `dpl_FKDRf5diFLERmJfno2aouPtKP1NH` is READY on `staging`; both the stable alias and generated deployment URL returned HTTP 200 with the missing-account notice. Vercel's deployment file UIDs match the local SHA1 for `http.ts` and `redirects.ts`. `/api/ready` remains 503 because public signup is enabled. The initial redeploy `dpl_6k7xfdbNL99Li59tz8Mu2pK1kuc8` failed with `missing_lock_file`; retrying with `rootDirectory: src` built successfully. No credentials or Auth POSTs were sent; Production/GitHub/Supabase were unchanged. Step 5 remains open for real Auth smoke tests and browser/cache checks.

**Auth route method check on the current Preview:** `GET` to `/api/auth/sign-in`, `/api/auth/sign-out`, `/api/auth/recover`, `/api/auth/update-password`, `/api/auth/mfa/enroll`, and `/api/auth/mfa/challenge` returned 405 with empty bodies and no `Set-Cookie`; `x-matched-path` matched each endpoint. This confirms route mapping and rejects GET; it is not a login/MFA test and the 405 responses are not evidence for POST cache headers.

**Preview recheck, 2026-12-09:** Vercel confirms `dpl_75yQbcmHzkQDTrouYYMhy3bWJZHp` READY on `staging`; its generated alias works. `/` returned 200; two requests had distinct CSP nonces, each matching HTML; `/workspace` and `/mfa` returned `private, no-store` plus Next redirect signals with no MFA action; `/api/ready` returned 503 because public signup remains enabled while Auth is reachable. The user-provided `amigosolidariosofc.vercel.app` alias returns 404. This does not prove the latest local recovery fix is deployed, because the repo has no remote refs and the deployment response exposes no Git source. Authenticated session, POST route behavior and visual browser navigation remain unverified.

**Unauthenticated MFA page follow-up — corrected locally and in Preview:** `src/app/mfa/page.tsx` checks the session server-side before showing the client form. At that point, Preview `dpl_75yQbcmHzkQDTrouYYMhy3bWJZHp` returned an anonymous redirect signal for `/mfa` and no setup button. The automated fetch helper does not prove the browser completes the visual navigation; keep that specific check open. No login session or factor was created.
- [x] **Step 6: Re-list Vercel Production deployments** and confirm no deployment was created or promoted; record all pass/fail evidence in the checklist and backlog. **2026-12-09:** project remains `live=false`; the only Production-target deployment listed is the earlier `CANCELED` `dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x`. Latest successful deployment is staging; none was promoted.

**Preview redeploy after readiness correction — 2026-12-09:** deployment `dpl_EGqciCjuadSLmkcNCJ7WZFLp2WgF` is `READY` at target `staging` for project `amigosolidariosofc`. `/` returned 200, `/api/health` returned 200, and `/api/ready` returned 503 with `publicSignupPolicy=enabled` while Auth and REST were reachable. App source was uploaded without `.env` files, dependencies, documentation, or database migrations. A temporary Vercel share link used for these HTTP checks was revoked immediately. Login, MFA, sessions, and authenticated-cache isolation remain unverified; Step 5 stays open. No Production deployment or domain was changed.

**Latest readiness correction verification — 2026-12-09:** current Vercel project metadata reports `dpl_3VBtLEByGZjdJDw7NcUibd6KxpU4` READY at target `staging`, with SSO enabled and `live=false`. `/api/ready` returns 503 with `publicSignupPolicy=enabled` and `syntheticAuthAllowlist=unconfigured`, while Supabase Auth and REST are reachable. This confirms the diagnostic and deployment only; it does not verify a real login, MFA, authenticated-cache isolation, or an Auth account. Connected Supabase tools do not provide Auth user provisioning, and no dashboard action was taken. Task 5 remains open until the authorized synthetic account and Preview Auth checks are completed. Production remains untouched.

**Preview follow-up — 2026-12-11:** project `amigosolidariosofc` now reports `dpl_WQz4eDLwJK1W7HzStJjr8P2hiajm` READY, target `null`/Preview, SSO enabled, and `live=false`. Smoke returned `/` 200, `/api/health` 200, `/api/ready` 503 (`publicSignupPolicy=enabled`; Auth/REST reachable); unauthenticated `/workspace` and `/mfa` return `private, no-store` with redirect markers and no protected content. This deployment includes the current source and was created after the Preview-only allowlist variable was set; it does not prove sign-in, session refresh, logout, TOTP, CSP nonce behavior across repeated requests, or authenticated-cache isolation. Supabase project `ephujmowttoqckmlizpm` is `ACTIVE_HEALTHY` with four migrations. The connected Supabase tool inventory has no Auth URL/configuration writer, and CUA reported local browser access unavailable, so redirect allowlist configuration and real Auth verification remain pending. No Auth setting, database object, Production target, or GitHub content was changed. Task 5 remains open.

**Auth response cache follow-up — 2026-12-11:** Preview `dpl_5KsUNjw2BfiDbwH84u1bqjCrxxDz` is READY. Remote GETs to all six `/api/auth/*` endpoints return 405, `Cache-Control: private, no-store`, no `Set-Cookie`, and `x-vercel-cache: MISS`. The Proxy now applies `private, no-store` to the entire Auth API namespace. `/` returned 200 twice, with all 13 HTML CSP nonces matching each response's CSP header nonce. Anonymous `/workspace`, `/mfa`, and `/update-password` remain empty redirect shells with `private, no-store`; observed `PRERENDER` cache labels do not expose content, but authenticated cache isolation remains unverified without a real session. `/api/ready` remains 503 because public signup is enabled. Task 5 stays open for authenticated login/refresh/logout/TOTP/cache checks and redirect configuration.

### Task 6: Bound recovery-grant issuance and isolate cleanup

**Files:**
- Existing DEV migration: `supabase/migrations/20261209071345_sigs_auth_recovery_grant_limits.sql`
- Create: `supabase/tests/database/sigs_auth_recovery_grant_limits.test.sql`
- Create: `supabase/tests/database/sigs_auth_recovery_grant_dedupe_rehearsal.test.sql`
- Modify: `docs/00-governanca/CHECKLIST_EXECUCAO.md`
- Modify: `docs/00-governanca/BACKLOG.md`

**Requirements:** lock the grants table against concurrent writers before cleanup/deduplication and retain the lock through unique-index creation; delete expired rows before ranking duplicates; among valid duplicates prefer a `claimed` row with the latest `expires_at`; add one row maximum per `(user_id, session_id)`; repeated issue for an existing unexpired `active` grant returns that same ID without extending its expiry; a `claimed` grant cannot be reopened or replaced before it is consumed/expired; expired-grant pruning deletes only rows owned by `auth.uid()` and must preserve other users' expired rows. Keep the grant table private and preserve existing RLS/role grants and `SECURITY INVOKER` RPC boundaries. Do not alter the already-applied migration; use a new additive migration.

- [x] **Step 1: Write rollback-safe SQL regression tests** for repeated issue/idempotence, non-extended expiry using a deliberately distinct future expiry (not transaction-stable default `now()`), claimed-grant replacement rejection, and cross-user expired-row preservation; add a mixed duplicate fixture rehearsing expired-claimed and multiple valid-claimed rows.
- [x] **Step 2: Demonstrate RED** against the existing DEV migration state without persisting changes. Rollback-only test returned 6/14 before migration; post-test checks confirmed 0 grant rows and no new index.
- [x] **Step 3: Add the new migration** and prove focused SQL tests GREEN in rollback-only mode. Rehearsed the actual migration with expired/valid `claimed` duplicates plus all limit tests in one transaction: `finish(true)` returned `ok 18`; rollback left 0 rows and no index.
- [x] **Step 4: Independent review** of the migration and tests. Initial review found three Important issues; fix round 1 addressed all; re-review approved with no new Important/Critical findings.
- [x] **Step 5: Apply only to Supabase DEV** after rollback-only tests and review pass. Migration `20261209071345_sigs_auth_recovery_grant_limits` recorded; unique index present, RLS enabled, 0 grant rows, expected definer/invoker and grants confirmed. Post-apply pgTAP: 14/14 limit, 4/4 dedupe, 28/28 prior regression. Production remained untouched.

### Task 7: Bound Auth JSON request bodies

- [x] Replace unbounded JSON parsing in sign-in, recovery request, password update, and TOTP challenge with a shared streaming parser capped at 32 KiB. Reject oversized `Content-Length` early, cancel streams when actual bytes exceed the cap, reject invalid UTF-8/malformed JSON, and return generic 400/413 responses before Auth calls. RED: 4 parser tests failed before implementation; route coverage confirms oversized sign-in never reaches Supabase. GREEN: 53/53 focused Auth tests, 307/307 full suite, successful production build, focused Biome, and `git diff --check`. No deployment or remote configuration change.
- [x] **Parser follow-up:** review found fragment-count memory amplification through empty stream chunks. The parser now uses a fixed-size byte buffer and rejects after 32 consecutive empty chunks. RED/GREEN tested cancellation; parser 6/6 and full suite 308/308, build, typecheck, focused Biome, and `git diff --check` passed.

### Task 8: Report partial local sign-out clearly

- [x] Distinguish successful local cookie removal from an unconfirmed Auth revocation. The sign-out endpoint returns `localSignedOut` based on Auth cookie deletion; when local sign-out succeeded but revocation failed, the UI navigates to login and displays a generic notice. If no local deletion occurred, it stays and reports failure. Tests cover both branches and the message/query cleanup. RED/GREEN route, UI and login tests passed; full suite 312/312, build, lint (14 informational suggestions, 0 errors), typecheck and diff checks passed. No remote changes.

### Task 9: End the recovery Auth session on terminal password-update outcomes

- [x] Once identity and recovery-session binding are validated, clear the recovery marker and sign out locally if the grant claim is unavailable/consumed or `updateUser` fails/has an uncertain outcome. Do not sign out when a different identity/session fails validation. Successful password update also uses the same cleanup helper. RED showed failed/uncertain paths did not call sign-out; GREEN confirms local Supabase cookie deletion survives an unconfirmed revocation. Recovery-route tests 9/9, full suite 313/313, build, lint (14 informational suggestions, 0 errors), typecheck, and diff checks passed. No remote changes.

## Final Verification Commands

Run after all task-specific RED/GREEN cycles:

- `npm test`
- `npm run lint`
- `npm run typecheck`
- `npm run build`
- `git diff --check` and `git diff --cached --check`

If WSL remains unusable, report pgTAP as blocked and retain the last passing local run as dated historical evidence only.

Review the [Supabase SSR advanced guide](https://supabase.com/docs/guides/auth/server-side/advanced-guide) and [current Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits) again before implementation/release; cookie behavior and provider limits are service behavior that can change.
Review [Vercel Runtime Logs](https://vercel.com/docs/logs/runtime) before enabling callback routes in Production; its current log details include request Search Params and retention varies by plan.

## Explicitly deferred gates

- First operational `SUPER_ADMIN`, staff invitations/provisioning, real user access, role assignment, business data/RLS, and mandatory per-role MFA: D00-04/14/15/16/18/24 remain open.
- Email delivery to a real inbox: requires an institution-controlled synthetic inbox and approved SMTP delivery path.
- Local pgTAP is not currently blocked: the last clean local run applied 9 migrations and passed 122/122 assertions on 2026-12-09; the local Supabase database container is up. Rerun after any SQL change. This does not replace remote Auth verification or institutional approval.
- Production Vercel deployment and Production Supabase: outside scope and remain untouched.



## Plan amendment — atomic recovery grant (2026-12-08)
After Task 3 review found that an HMAC cookie alone allows concurrent reuse, the approved DEV/Preview implementation adds exactly one private-schema grant table with authenticated-session RLS and narrowly scoped SECURITY INVOKER functions. Apply the migration to DEV only after independent review and a rollback-only SQL verification; never touch Production. This is the only database change admitted by the amendment. The current DEV project was confirmed ACTIVE_HEALTHY with no public application tables and one existing migration. Recovery email remains disabled; no delivery variables are configured.


- **Supabase DEV scope amendment (2026-12-08):** Task 3 may add and verify only the private recovery-grant helper table/function in DEV. The local project public schema was verified empty; do not apply any unrelated migration. Apply the helper migration only after local review plus rollback-only DEV SQL verification. No Production or email delivery changes.



## Plan amendment — recovery grant RLS initPlan (2026-12-09)
O Advisor DEV reportou quatro avisos de performance nas policies da tabela privada criada pela Task 3. A migration `20261209084738_optimize_sigs_auth_recovery_rls_initplan.sql` apenas envolveu auth.uid()/auth.jwt() em SELECT para initPlan, mantendo roles, operações e predicados. O teste novo e regressões foram executados no DEV em transações rollback-only; o Advisor security/performance/health voltou sem issues. Nenhuma tabela, grant, RPC ou Production foi alterada por esta emenda.

## Verificação adicional local — migrations recovery (2026-12-09)
O Supabase CLI 3.5.0 local falhou ao aplicar `20261209071345_sigs_auth_recovery_grant_limits.sql`, pois `LOCK TABLE` exige uma transação explícita e o runner local não a adiciona. O arquivo agora delimita a migration com `BEGIN/COMMIT`, mantendo o lock sobre cleanup, deduplicação e índice. Essa alteração afeta somente o invólucro transacional; o corpo/semântica do hardening remoto já aplicado não foi alterado no banco hospedado. Aplicação local confirmou 9/9 migrations. pgTAP inicial identificou exceção intencional das três RPCs `authenticated` na checagem global de funções públicas; a asserção agora exclui somente essas assinaturas exatas, enquanto `sigs_auth_recovery_grants.test.sql` confirma grants e `SECURITY INVOKER`. Seis suites locais: 122/122. Nenhum usuário, dado/grant recovery ou destino remoto foi alterado.

**Rechecagem anônima de cache/headers — 2026-12-09:** no deployment `dpl_FKDRf5diFLERmJfno2aouPtKP1NH`, duas requisições a `/` retornaram 200; cada resposta tinha nonce CSP próprio e as 13 ocorrências HTML conferiam com o nonce daquela resposta. GET nas seis rotas de Auth retornou 405, corpo vazio e sem `Set-Cookie`; isso confirma mapeamento e rejeição a GET, não valida POST. `/workspace` e `/mfa` sem sessão retornaram 200, `Cache-Control: private, no-store`, `x-nextjs-prerender: 1`, `x-vercel-cache: HIT` e digest Next de redirect para `/`; nenhum conteúdo de workspace nem formulário MFA apareceu. A documentação local do Next 16 explica que, com Cache Components, o shell vazio pode sair antes da checagem request-time e preservar status 200 ([status codes](https://nextjs.org/docs/app/api-reference/file-conventions/loading#status-codes), [auth com Cache Components](https://nextjs.org/docs/app/guides/authentication-with-cache-components)). **Inferência:** o HIT pode ser do shell estático, sem conteúdo privado. Não comprova isolamento de sessão autenticada; manter verificação E2E aberta até existir conta sintética. Nenhum POST, email, conta ou mudança remota foi criado.

**Confirmação do shell PPR no artefato local e no Preview — 2026-12-09:** o manifesto do build classifica /workspace e /mfa como PARTIALLY_STATIC, com resposta vazia, computação bloqueante e HTML de 0 bytes. O deployment dpl_FKDRf5diFLERmJfno2aouPtKP1NH tem UIDs SHA1 iguais aos arquivos locais next.config.ts, proxy.ts, workspace/page.tsx e mfa/page.tsx. Isso confirma que o HIT observado corresponde ao shell vazio do Next; a autenticação é verificada na parte bloqueante. Continua pendente testar a parte dinâmica com uma sessão sintética válida.

**Rechecagem do callback de recuperação — 2026-12-09:** o código atual exige que o usuário retornado seja o UUID sintético aprovado, que o e-mail corresponda ao destinatário configurado e que sub do token corresponda à identidade. O teste específico "different Supabase user even with the approved email" cobre a divergência e confirma que nenhum grant é emitido. npm test -- src/app/auth/callback/route.test.ts: 1 arquivo, 22/22 testes passou. O achado antigo de ausência dessa checagem não se aplica ao código atual; não houve alteração de código nem acesso remoto.

**Estado atual do Preview — 2026-12-09:** a Vercel lista `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` como READY em `staging`; `/` responde 200 e `/api/ready` responde 503 porque o cadastro público do Supabase DEV continua habilitado. O projeto está `live=false`; a conta/UUID sintético ainda não foi configurada e login, sessão e MFA reais seguem sem validação. Nenhum deployment de produção ou configuração remota foi alterado.

**Rechecagem posterior da API Vercel — 2026-12-09:** confirmei que `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` continua READY em `staging`; os cinco deployments mais recentes listados estão em `staging`, e o único deployment com alvo `production` permanece `CANCELED`. Isso substitui o rótulo de “mais recente” de snapshots Preview anteriores neste mesmo dia. A checagem não confirma login, MFA ou cache autenticado.

**Estado mais recente após novo deployment — 2026-12-09:** `dpl_EGqciCjuadSLmkcNCJ7WZFLp2WgF` está `READY` em `staging`; o projeto segue `live=false` e SSO está ativado para deployments fora de domínios customizados. A listagem de Production ainda contém somente `dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x`, cancelado. Este estado substitui snapshots anteriores do Preview. Nenhuma promoção, alias de Production ou alteração de banco foi feita.

**Checagem anônima do Preview atual — 2026-12-09:** `/` e `/api/health` responderam 200; a página exibiu o aviso de conta sintética não configurada e os nonces HTML corresponderam à CSP (13 ocorrências). `/workspace` e `/mfa` responderam 200 com `private, no-store`, `x-nextjs-prerender=1` e `x-vercel-cache=HIT`; ambos continham o redirect Next para `/`, sem painel/formulário MFA nem `Set-Cookie`. Dez nonces HTML de cada resposta corresponderam à CSP. Isso confirma apenas o shell anônimo/redirecionamento; isolamento de cache com sessão autenticada continua pendente. Todos os links temporários de verificação foram revogados.

**Revalidação atual — 2026-12-11:** a allowlist sintética agora só opera em DEV/Preview; suíte local passou 362/362, lint, TypeScript e build. Revisão focada de login, callback e MFA: 4 arquivos/86 testes PASS. Preview `dpl_7b1WcUPNfcnoGK8vcUHq2tchw1F2` está READY; `/api/health` 200 e `/api/ready` 503 por cadastro público DEV habilitado. Nenhum login, sessão, TOTP ou email real foi executado. Os passos 3 e 4 continuam pendentes: o conector não edita Auth, o browser não está disponível nesta sessão, a senha da conta não foi obtida e não há configuração de recovery email no Preview. Production continua desativada.

**Rechecagem posterior — 2026-12-11, 22h02 BRT:** a consulta agregada ao Supabase DEV confirmou uma conta ativa e confirmada; a senha não foi acessada. Vercel confirmou `dpl_2W2eCCj4vQVSBs17Ma8JvuHMBPtg` como deployment mais recente `READY`, target Preview (`null`), com `live=false`. Logs agregados de Auth não retornaram eventos de cadastro na janela 10/12 21h59–11/12 21h59 BRT; cobertura fora dessa janela não foi inferida. Isso não executa nem comprova login, sessão, MFA ou recovery. Os passos 3–4 permanecem pendentes; Production não foi alterada.
## Revalidação de estado — 2026-12-13

- O código Auth/SSR/TOTP/recovery tem cobertura local: a suíte mais recente passou com 426/426 testes Vitest e runner Node 15/15; build, lint, typecheck e E2E Auth local passaram. Essas verificações locais não homologam Preview autenticada ou Production.
- Isso não conclui os passos hospedados: login autenticado na Preview, refresh/logout/TOTP com conta sintética hospedada e fluxo de recuperação com inbox controlada permanecem pendentes. A rota de Auth segue intencionalmente restrita à allowlist sintética de DEV/Preview; Production falha fechada.
- Supabase DEV ainda tem cadastro público habilitado, readiness retorna 503 e a conexão disponível não oferece escrita de Auth config/Admin. Nenhuma credencial compartilhada foi usada ou documentada. Não conceder `SUPER_ADMIN` antes dos gates D00-14/15/16/24, verificação de identidade, MFA e bootstrap auditável.
- Vercel Preview segue `READY`, `target=null`, SSO ativo, sem alias confirmado; projeto `live=false`. Nenhum deployment Production foi promovido. Revalidar estado remoto antes de qualquer passo que dependa dele.
- **E2E local reexecutado em 13/12:** `npm run test:e2e:local-auth` PASS. Refresh Proxy→RSC (`/workspace`) e refresh no Route Handler (`/api/auth/mfa/enroll`) comprovaram `Expires: 0`, `Pragma: no-cache`, `Cache-Control` restritivo, `Set-Cookie`, access token alterado e nova expiração. Login/CSP, TOTP, recovery/Mailpit, troca de senha, rejeição da senha anterior e logout passaram; cleanup de conta e mensagens 200. Isso valida apenas a stack local descartável. Passos hosted Preview e gates institucionais permanecem abertos.
