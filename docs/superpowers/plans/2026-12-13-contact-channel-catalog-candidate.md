# Contact Channel Catalog Candidate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a local-only M02 candidate for managing available contact-channel options per unit, without recording preferences, consent, recipients, messages, or sending communications.

**Architecture:** Use a dedicated `contact_channels` table and append-only version table with unit scope and optimistic concurrency. Implement API and page using existing service-catalog patterns, with separate capability codes and no assignments, policies, or grants; block reactivation until D00-09 is decided.

**Tech Stack:** Next.js App Router, React, TypeScript, Supabase/PostgreSQL, Vitest, pgTAP.

**Spec:** `docs/superpowers/specs/2026-12-13-contact-channel-catalog-candidate.md`

## Global Constraints

- Use only the local Supabase stack; do not access hosted DEV or Production.
- Do not create role-permission mappings, user-role assignments, RLS policies, or API grants.
- Keep every positive operational access path closed until institutional homologation.
- No contact preferences, consent, recipient identity, communication content, delivery, or send permission.
- No assumed effective-date, retroactivity, or reactivation semantics; reactivation stays blocked.
- Preserve unit isolation, AAL2, same-origin checks, append-only history, and fail-closed authorization.

## Review Focus

- Unknown or duplicate catalog keys — route rejects; this feature has one fixed catalog key.
- Inactive unit — reads and writes are denied without data exposure.
- Unauthorized or lower-AAL session — denied before business queries or writes.
- Stale version — return 409 and preserve the latest row/history.
- Inactive item reactivation — reject until D00-09 defines the lifecycle.

---

### Task 1: Local schema and permission candidates

**Files:**
- Create `supabase/migrations/20261213140000_sigs_contact_channels_catalog_candidate.sql`
- Create `supabase/tests/01m_contact_channels_catalog_draft.test.sql`
- Modify `supabase/tests/01c_rbac_foundation.test.sql`
- Modify `supabase/tests/01l_rbac_matrix_traceability.test.sql`

**Interfaces:**
- Catalog codes: `config.contact_channels.read_active`, `config.contact_channels.manage`.
- Row response: `{ id, name, status, version }`; the unit is scope only and is not returned as mutable data.
- Version history: service id, unit id, previous/new version, name, status, Auth actor id and database timestamp.

- [ ] Write pgTAP tests for schema/RLS/privileges, explicit status, versioning, append-only history, actor/timestamps, no role/user assignments, no policies/grants, inactive-unit writes blocked, and inactive-to-active transition rejected.
- [ ] Run focused pgTAP and verify expected RED before adding the migration.
- [ ] Add dedicated table, permission candidates, transaction-safe history trigger, unit-active guard, immutable scope/provenance, delete/truncate/history mutation guards, and no reactivation.
- [ ] Run focused pgTAP, then local migration/test suites; do not apply to hosted Supabase.

### Task 2: Protected API

**Files:**
- Create `src/app/api/units/[unitId]/contact-channels/route.ts` and `.test.ts`
- Create `src/app/api/units/[unitId]/contact-channels/[channelId]/route.ts` and `.test.ts`

**Interfaces:**
- GET returns `{ ok, canRead, canManage, items }` with only active items for readers and all items for authorized managers.
- POST accepts only `{ name, status }` with explicit status and `config.contact_channels.manage`.
- PATCH accepts only `{ name?, status?, version }`, filters by id + unit + expected version, and never reactivates an inactive item.
- Writes return only `{ ok, id, version? }`; stale OCC returns 409 and current version.

- [ ] Add tests for AAL2, same-origin, independent capabilities, active-unit check, strict payload, unit isolation, 409, and no reactivation.
- [ ] Implement GET/POST/PATCH by reusing the existing authorization and Supabase server-client patterns; never add grants or policies.
- [ ] Run route tests, lint/format, and typecheck.

### Task 3: Protected candidate page

**Files:**
- Create `src/app/workspace/units/[unitId]/contact-channels/page.tsx`
- Create `src/app/workspace/units/[unitId]/contact-channels/contact-channels-catalog.tsx` and `.test.tsx`
- Modify `src/app/workspace/units/units-list.tsx` and `.test.ts`
- Modify `src/lib/supabase/server-callsite-guard.ts` and `.test.ts`

**Interfaces:**
- The UI uses the API contract from Task 2.
- Page copy must say this configures available channels only; it does not store preferences/consent or send messages.
- Only active units link to this page. Read/manage controls remain hidden without explicit API capabilities.

- [ ] Test fail-closed loading, permission-driven visibility, active/inactive list separation, create/edit validation, stale 409 refresh, and no reactivation.
- [ ] Implement responsive candidate UI with explicit status selection at creation and no communication controls.
- [ ] Run focused UI tests, complete `npm test`, lint, typecheck, and build sequentially.

### Task 4: Review, checklist, and checkpoint

**Files:**
- Modify `docs/00-governanca/CHECKLIST_EXECUCAO.md`
- Modify `docs/00-governanca/HISTORICO_EVIDENCIAS_CHECKLIST.md`

- [ ] Independently review Tasks 1–3 against the spec and report actionable findings.
- [ ] Fix material findings, then run `supabase test db`, `npm test`, lint, typecheck, build, and `git diff --check`.
- [ ] Record precise counts and candidate-only gates in checklist/history.
- [ ] Commit only feature files; preserve unrelated dirty documentation and never push/deploy.
