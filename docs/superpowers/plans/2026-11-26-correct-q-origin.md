# Correct Q001–Q215 Provenance Plan

> **For agentic workers:** Use this checklist task-by-task; do not alter historical audit entries.

**Goal:** Align the current SIGS baseline and all 215 matrix origins with the source SIGS 2.0 category table, while preserving the fact that question wording was written internally.

**Architecture:** Use the attached SIGS 2.0 as the source of category/range provenance and the current project files as the documents to reconcile. Amend active requirements/governance docs and all Q001–Q215 CSV Origin cells; append superseding audit entries instead of rewriting historical findings.

**Tech Stack:** Markdown, semicolon-delimited CSV, TypeScript/Vitest.

**Spec:** User-approved direction in this conversation: derive Q001–Q215 from SIGS 2.0 and mark them as derived; Q216–Q250 remain team proposals.

## Global Constraints

- Preserve all pending institutional homologation gates.
- Do not claim the source contains literal question wording; the source lists categories/ranges, not Q151–Q215 question sentences.
- Preserve previous audit entries as historical records and explicitly supersede incorrect findings.
- Do not change Q216–Q250 provenance.

## Review Focus

- Source range table: verify SIGS 2.0 §11 includes Q001–Q215 and Q151–Q215 categories.
- Domain support: verify SIGS 2.0 includes M16 Home Care, M17 drivers, M18 fleet/logistics.
- Thematic crosswalk: verify exact category labels/ranges, Q216–Q250 proposal status, and Q001–Q150 references match actual SIGS 2.0 section/module titles.
- CSV: verify exactly 65 rows Q151–Q215 cite SIGS 2.0 as thematic/category origin and retain internal wording status.
- Decision register: keep baseline homologation pending without misrepresenting inclusion as an unresolved source question.
- Regression: detect reintroduction of claims that Q151–Q215 are absent from SIGS 2.0.

---

### Task 1: Reconcile active provenance documents

**Files:** `ETAPA_00.md`, `ESCOPO_BASELINE.md`, `REGISTRO_DECISOES_PENDENTES.md`, `README-matriz.md`, `SRS.md`, current SIGS design/Part 01A plan.

- [x] Update Q001–Q215 provenance to SIGS 2.0 categories/ranges, with internally authored wording.
- [x] Keep Q216–Q250 as proposals and baseline homologation pending.
- [x] Remove the erroneous decision asking whether Q151–Q215 exist in or should be included from the source.
- [x] Replace incorrect Q001–Q150 thematic section references with original SIGS 2.0 module/section citations.
- [x] Separate exact SIGS 2.0 category labels from internal matrix themes; identify Q216–Q250 as proposals without source categories.

### Task 2: Correct row-level provenance

**File:** `docs/01-requisitos/matriz-rastreabilidade-Q001-Q250.csv`.

- [x] Update `Origin` for Q001–Q215 by exact category/range; leave statuses and other columns intact.
- [x] Verify Q001–Q215 cite SIGS 2.0 and Q216–Q250 remain proposals.

### Task 3: Protect the correction

**Files:** `src/lib/quality/requirements.test.ts`, `AUDITORIA_DOCUMENTAL.md`, `BACKLOG.md`.

- [x] Add a regression against false “absent from SIGS 2.0” provenance.
- [x] Append a superseding audit record; do not rewrite the earlier audit trail.
- [x] Run the focused requirement-document test and `git diff --check`; lint and typecheck also pass.
- [x] Run the focused crosswalk regression; all 16 category/range labels and ten Q001–Q150 thematic mappings match the documented SIGS 2.0 source.
