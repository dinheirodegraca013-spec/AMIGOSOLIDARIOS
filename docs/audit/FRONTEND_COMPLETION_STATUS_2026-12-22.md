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
| Module-specific Playwright scenarios | 37/37 (100%) | M01–M37 |
| Full Vitest and Node suites | 1,417 Vitest + 43 Node passed | CI #336 all four jobs passed |
| Prototype screens with real API/persistence | 0/37 | Prototype-only boundary; operational workspace surfaces are outside this denominator |
| Overall frontend completion / acceptance | Not calculated | A requirement-by-requirement acceptance denominator is still incomplete; no percentage inferred |

The module-by-module surface, form status, test path, browser scenario coverage, API boundary and remaining scope are in [FRONTEND_COMPLETION_MATRIX.csv](FRONTEND_COMPLETION_MATRIX.csv). Broad browser evidence is from `scripts/e2e/prototype-keyboard.mjs`; the 37 module test files and all listed test suites were present at the audited commit.

### Limits and next work

The 26 module-specific scenarios cover local synthetic interactions; the broad smoke also proves route access, headings, demo disclaimers, control names and a 375 px layout. New local validation for M03/M05, M09/M12 and M13–M15 is in `scripts/e2e/prototype-m03-m05.mjs`, `scripts/e2e/prototype-m09-m12.mjs` and `scripts/e2e/prototype-m13-m15.mjs`. The scenarios create synthetic drafts/requests, submit a synthetic encounter, confirm M12 clinical access remains blocked, select F06 in M13, filter M14 to the single domiciliary card while excluding both in-person cards, and search/clear M15, then test empty states in M21/M22 and navigate to M23 class planning. All four E2E commands and lint passed locally. CI #339 reran M03/M05 and M13–M15 E2E successfully, but application lint failed due to extra CR bytes at EOF in three published files. I isolated the connector line-ending behavior; this worktree sends exact UTF-8 bytes on the next checkpoint. These checks do not prove complete workflows, all form acceptance criteria, full accessibility conformance, operational integration, permission behavior or technical acceptance. Local synthetic drafts are not presented as persisted records. Remaining gaps are tracked per module in the CSV; institution-dependent clinical, scheduling, inventory, notification, reporting and operational rules remain gated where noted.

Production and hosted Supabase were not changed. PR #5 remains draft/open and was not merged.

### Local follow-up evidence — 2026-12-22

- M21 E2E selects a matched synthetic stock item, opens a local movement preview and verifies focus moved to the new section title; M22 filters to a matched proposal and opens its local detail; M23 opens the planning preview and verifies six pending criteria plus the no-registration notice.
- M28 E2E covers empty search, reset, filtering to the expenses area, opening its details and the non-operational notice. M21, M22 and M28 repeated action buttons identify the associated synthetic record in the accessible name.
- Focused checks passed: M21/M22/M28 Vitest 15/15, M21–M23 and M28–M30 E2E runners, Biome on changed files and `git diff --check`.
- CI #347 (`51011796110`) passed all four jobs for checkpoint `47dec3908d5e83097ba5d9e8eeaa577f1682c168`.
- Module maturity and overall frontend completion remain unchanged; these are focused local checks, not complete acceptance.


### Incremento E2E M25–M27

Foi acrescentado scripts/e2e/prototype-m25-m27.mjs: M25 alterna período/escopo fictícios, M26 verifica busca sem resultados e M27 pesquisa e abre ficha demonstrativa. O runner passou localmente sem chamadas /api/ nem erros de página. Cobertura específica: 29/37 (78,4%); isso continua sendo cobertura E2E de protótipos, não percentual de conclusão funcional. CI #340 passou nos quatro jobs para o checkpoint anterior; o novo runner aguarda o CI do próximo checkpoint.


### Incremento E2E M28–M30

O runner scripts/e2e/prototype-m28-m30.mjs passou localmente: M28 mostra estado vazio da busca, M29 abre metadados fictícios e M30 filtra categoria sintética. Zero chamadas /api/ e zero erros de página. A cobertura específica fica em 32/37 (86,5%); continua independente da conclusão funcional geral. CI #343 passed all four jobs, including the M28–M30 runner.


### Incremento E2E M31–M34 e M37

O runner scripts/e2e/prototype-m31-m34-m37.mjs passou localmente: filtro M31, prévia M32, prévia/histórico M33 e estados vazios M34/M37. Zero chamadas /api/ e zero erros de página. Há pelo menos um cenário de interação local sintética para cada um dos 37 módulos. Isso não equivale a 100% do frontend nem cobre todos os critérios e fluxos.


CI #343 / run 51004819559 passed nos quatro jobs. Os runners M28–M30 e M31–M34/M37 foram executados e aprovados; lint, typecheck, builds e demais verificações do workflow também passaram.
