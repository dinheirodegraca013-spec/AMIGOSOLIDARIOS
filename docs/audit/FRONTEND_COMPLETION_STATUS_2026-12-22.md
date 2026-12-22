## Frontend evidence snapshot

**As of:** 2026-12-22 UTC  
**Repository:** `dinheirodegraca013-spec/AMIGOSOLIDARIOS`  
**Branch:** `codex/sigs-pr4-ui-integration-20261221`  
**Commit:** `8bf54711a32190376158a22c1aae5aac622c466f`  
**Scope:** SIGS 2.1 M01–M35 approved baseline; M36–M37 remain SIGS 2.2 candidates.

| Frontend dimension | Observed result | Interpretation |
| --- | ---: | --- |
| Dedicated prototype routes returned 200 | 37/37 (100%) | Route availability only |
| One H1 and explicit demo notice | 37/37 (100%) | Page structure and demo boundary |
| Controls have accessible names | 37/37 (100%) | Name smoke only; not a full WCAG audit |
| No horizontal overflow at 375 px | 37/37 (100%) | One mobile viewport; tablet/desktop not measured here |
| Module-focused test files present | 37/37 (100%) | Presence is not proof of complete behavior |
| Module-specific Playwright scenarios | 21/37 (56.8%) | M01–M08, M10–M11, M13–M20, M24, M35–M36 |
| Full Vitest and Node suites | 1,417 Vitest + 43 Node passed | CI #336 all four jobs passed |
| Prototype screens with real API/persistence | 0/37 | Prototype-only boundary; operational workspace surfaces are outside this denominator |
| Overall frontend completion / acceptance | Not calculated | A requirement-by-requirement acceptance denominator is still incomplete; no percentage inferred |

The module-by-module surface, form status, test path, browser scenario coverage, API boundary and remaining scope are in [FRONTEND_COMPLETION_MATRIX.csv](FRONTEND_COMPLETION_MATRIX.csv). Broad browser evidence is from `scripts/e2e/prototype-keyboard.mjs`; the 37 module test files and all listed test suites were present at the audited commit.

### Limits and next work

The 21 module-specific scenarios cover local synthetic interactions; the broad smoke also proves route access, headings, demo disclaimers, control names and a 375 px layout. New local validation for M03 and M05 is in `scripts/e2e/prototype-m03-m05.mjs`; M13–M15 coverage is in `scripts/e2e/prototype-m13-m15.mjs`. The scenarios create a synthetic draft in M03, a session-only request in M05, select F06 in M13, filter M14 to the single domiciliary card while excluding both in-person cards, and search/clear M15. Both E2E commands and lint passed locally. CI #338 ran M13–M15 but failed lint due to an extra CR at EOF in `package.json` and its runner; line endings are normalized in this worktree, and CI for the corrective checkpoint is pending. These checks do not prove complete workflows, all form acceptance criteria, full accessibility conformance, operational integration, permission behavior or technical acceptance. Local synthetic drafts are not presented as persisted records. Remaining gaps are tracked per module in the CSV; institution-dependent clinical, scheduling, inventory, notification, reporting and operational rules remain gated where noted.

Production and hosted Supabase were not changed. PR #5 remains draft/open and was not merged.

