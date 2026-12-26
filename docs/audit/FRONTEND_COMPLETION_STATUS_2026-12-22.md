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
| No horizontal overflow at 375, 768 and 1440 px | 111/111 route/viewport checks (100%) | One mobile, tablet and desktop width; other browser/device combinations remain unmeasured |
| First two keyboard focus targets named and visible at 375 px | 37/37 modules (74 focus steps) | Focus smoke only; does not test every control or full WCAG behavior |
| Module-focused test files present | 37/37 (100%) | Presence is not proof of complete behavior |
| Module-specific Playwright scenarios | 37/37 (100%) | M01–M37 |
| Full Vitest and Node suites | 1,417 Vitest + 43 Node passed | CI #336 all four jobs passed |
| Prototype screens with real API/persistence | 0/37 | Prototype-only boundary; operational workspace surfaces are outside this denominator |
| Overall frontend completion / acceptance | Not calculated | A requirement-by-requirement acceptance denominator is still incomplete; no percentage inferred |

The module-by-module surface, form status, test path, browser scenario coverage, API boundary and remaining scope are in [FRONTEND_COMPLETION_MATRIX.csv](FRONTEND_COMPLETION_MATRIX.csv). Broad browser evidence is from `scripts/e2e/prototype-keyboard.mjs`; the 37 module test files and all listed test suites were present at the audited commit.

### Limits and next work

The 37 module-specific scenarios cover at least one local synthetic interaction per module. The broad smoke proves route access, headings, demo disclaimers, named controls and responsive layout at 375, 768 and 1440 px across all 37 routes. Runners also cover synthetic drafts/requests, the M12 clinical gate, M13 F06 selection, M14 modality filtering and M15 search/clear. These checks do not prove every workflow, form criterion, full accessibility conformance, operational integration, permission behavior or technical acceptance. Local synthetic drafts are not presented as persisted records. Remaining gaps are tracked per module in the CSV; institution-dependent clinical, scheduling, inventory, notification, reporting and operational rules remain gated where noted.

Production and hosted Supabase were not changed. PR #5 remains draft/open and was not merged.

### Local follow-up evidence — 2026-12-22

- M21 E2E selects a matched synthetic stock item, opens a local movement preview and verifies focus moved to the new section title; M22 filters to a matched proposal and opens its local detail; M23 opens the planning preview and verifies six pending criteria plus the no-registration notice.
- M28 E2E covers empty search, reset, filtering to the expenses area, opening its details and the non-operational notice. M21, M22 and M28 repeated action buttons identify the associated synthetic record in the accessible name.
- Focused checks passed: M21/M22/M28 Vitest 15/15, M21–M23 and M28–M30 E2E runners, Biome on changed files and `git diff --check`.
- CI #347 (`51011796110`) passed all four jobs for checkpoint `47dec3908d5e83097ba5d9e8eeaa577f1682c168`.
- Module maturity and overall frontend completion remain unchanged; these are focused local checks, not complete acceptance.

### Checkpoint M14/M23 — 22/12/2026

- PR #5 head: `b3ff4c5ca940a7d020650deac6563932db5d58c1` (open, draft, not merged).
- M14 browser test verifies the actual visible result set: three cards initially, one for Domiciliar, two for Presencial, and checks specific card headings.
- M23 course review buttons expose contextual accessible names; the browser test opens and closes a course review and validates the six planning gates.
- Vitest M21/M22/M23/M28: 22/22; Biome and diff check passed. E2E M13–M15 and M21–M23 passed with zero API requests/page errors.
- CI #349 (`51014746097`) passed four of four jobs, including application build, all prototype runners, migrations/pgTAP, Auth/MFA, and secret scan.
- No maturity increase is inferred from test coverage. Production and hosted Supabase were not modified.

### Responsividade — 22/12/2026

- O smoke `scripts/e2e/prototype-keyboard.mjs` agora verifica M01–M37 em 375 × 812, 768 × 1024 e 1440 × 900.
- Resultado local e CI #350: 111/111 combinações rota/viewport sem overflow; nomes dos controles, rota 200 e aviso demonstrativo foram verificados em cada combinação. Biome passou; CI terminou 4/4.
- Essa evidência cobre três larguras-alvo, sem alegar validação de todos os navegadores, dispositivos ou larguras intermediárias.
- Na largura mobile, o teste também percorre os dois primeiros alvos de Tab em cada módulo e confirma nomes acessíveis e foco visível: 74/74 alvos. Essa verificação adicional passou localmente; o checkpoint seguinte aguarda CI.


### Incremento E2E M25–M27

Foi acrescentado scripts/e2e/prototype-m25-m27.mjs: M25 alterna período/escopo fictícios, M26 verifica busca sem resultados e M27 pesquisa e abre ficha demonstrativa. O runner passou localmente sem chamadas /api/ nem erros de página. Cobertura específica: 29/37 (78,4%); isso continua sendo cobertura E2E de protótipos, não percentual de conclusão funcional. CI #340 passou nos quatro jobs para o checkpoint anterior; o novo runner aguarda o CI do próximo checkpoint.


### Incremento E2E M28–M30

O runner scripts/e2e/prototype-m28-m30.mjs passou localmente: M28 mostra estado vazio da busca, M29 abre metadados fictícios e M30 filtra categoria sintética. Zero chamadas /api/ e zero erros de página. A cobertura específica fica em 32/37 (86,5%); continua independente da conclusão funcional geral. CI #343 passed all four jobs, including the M28–M30 runner.


### Incremento E2E M31–M34 e M37

O runner scripts/e2e/prototype-m31-m34-m37.mjs passou localmente: filtro M31, prévia M32, prévia/histórico M33 e estados vazios M34/M37. Zero chamadas /api/ e zero erros de página. Há pelo menos um cenário de interação local sintética para cada um dos 37 módulos. Isso não equivale a 100% do frontend nem cobre todos os critérios e fluxos.


CI #343 / run 51004819559 passed nos quatro jobs. Os runners M28–M30 e M31–M34/M37 foram executados e aprovados; lint, typecheck, builds e demais verificações do workflow também passaram.


### Checkpoint de verificação frontend no head remoto — 22/12/2026

- Sobre a base remota PR #5 d9a7e4c, o build de produção passou com a correção dinâmica da rota de protótipo e os testes de contraste do login.
- 11 runners E2E passaram: teclado/responsividade M01–M37; interações M03–M37; axe em 40/40 URLs, zero violações. Nenhuma chamada de API foi feita pelos fluxos de protótipo.
- npm test: 1.429 Vitest e 43 Node aprovados. npm run lint: 355 arquivos aprovados. Isso valida o pacote local no snapshot do head remoto; a confirmação final do CI depende do novo checkpoint remoto.
- Maturidade e aceite final não mudam; telas demonstrativas não comprovam persistência nem jornada operacional hospedada.


### Estado inválido dos campos compartilhados — 22/12/2026

- `TextInput`, `TextArea` e `Select` preservam `aria-invalid` e exibem borda/foco de erro para `true`, `grammar` e `spelling`; `false` não ativa o estilo.
- `src/components/ui/fields.test.ts`: 3/3; typecheck, Biome e build aprovados.
- O aceite visual global segue pendente; esta alteração não muda maturidade funcional nem comprova persistência.
- CI #362 (run 51153717031) passou para a revisão de campos. O checkpoint M11 abaixo foi enviado e o CI #363 está em andamento.


### E2E sintético de filtros M11 — 22/12/2026

- O runner `scripts/e2e/prototype-m09-m12.mjs` agora escolhe serviço, unidade e profissional fictícios, verifica visualização Lista/Mês/Dia, contagem de 2 resultados no mês e zero no dia.
- Execução focal local: PASS; sem chamadas `/api/` e sem erros de página nos protótipos M09/M11/M12.
- É evidência de interação sintética; agenda real, persistência e aceite funcional continuam pendentes. O novo checkpoint aguarda CI.


### Uso de controles compartilhados no formulário M05 — 22/12/2026

- A recepção demonstrativa agora usa `Button`, `TextInput` e `Select` do design system compartilhado.
- `m05-reception-demo.test.ts`: 8/8 testes; Biome aprovado no componente alterado.
- Isso reduz variação nesta tela; não comprova aceite global do design system nem operação persistida.
- O CI #364 identificou o blob publicado de M05 como binário; o commit `d0433521dae884ca035e954ea72bac39f40e7b83` corrigiu a transferência. CI #365 (`51158549513`) passou integralmente.


### Correção do blob M05 e limpeza de filtros M19 — 22/12/2026

- M05: o CI #364 identificou o blob da tela como binário. A fonte local íntegra foi validada com 8/8 testes e Biome; este checkpoint republica os bytes corretos.
- M19: novo teste cobre busca + situação e a ação “Limpar filtros”, restaurando os três registros sintéticos. Vitest 6/6 e Biome aprovados.
- Ambos os fluxos são locais/sintéticos; persistência real e aceite global do frontend continuam pendentes. O CI #365 confirmou a correção e os E2E deste checkpoint.


### Matriz de aceite por requisito — 22/12/2026

- `FRONTEND_ACCEPTANCE_MATRIX.csv` cobre 646 critérios distribuídos nos 37 módulos: 610 no escopo aprovado 2.1 (M01–M35) e 36 candidatos 2.2 (M36–M37).
- Estados registrados: 539 `PARTIAL`, 107 `BLOCKED`, 0 `VERIFIED`. A contagem não representa percentual de conclusão; `VERIFIED` permanece vazio até a evidência e o aceite correspondente existirem.
- Foram removidas duas duplicatas exatas em M05 e corrigidas as 39 referências ao arquivo M05 inexistente. A reimportação CSV confirmou 646 linhas e 37 módulos.
- Limitações: critérios bloqueados por regra/permissão institucional permanecem separados; protótipos sintéticos não comprovam integração persistida nem aceite global.


### Busca e limpeza E2E M10 — 22/12/2026

- O runner `scripts/e2e/prototype-m09-m12.mjs` verifica busca pelo acompanhamento sintético `SOL-EXEMPLO-01` (1 de 2) e limpeza que restaura 2 de 2 registros.
- Runner dev passou, com zero chamadas de API e zero erros de página; `node --check` e Biome aprovados.
- CI #367 (`51162257671`) passou, incluindo a busca/limpeza de M10. M10 permanece demonstrativo; regras de SLA e propriedade dos dados seguem pendentes.


### Cobertura de interação E2E por módulo — 22/12/2026

- `FRONTEND_COMPLETION_MATRIX.csv` registra um cenário de interação no navegador para cada um dos 37 módulos. M06 é exercitado por dois runners; M10 inclui busca e limpeza.
- CI #367 (`51162257671`) passou: shards de módulos, keyboard/rotas, axe e headers/CSP. Cobertura automatizada não equivale a aceite institucional nem comprova persistência operacional.


### Keyboard accessibility expansion — 22/12/2026

- The mobile keyboard runner now traverses every visible, enabled focusable control in the initial state of each M01–M37 module: **416 distinct controls**. It checks accessible names, visible focus, unique DOM targets, and no focus entering the Next.js portal.
- The Chromium date input on M09 allows a bounded repeat while Tab moves through its internal date segments; other controls must advance focus. Responsive checks remain 375, 768, and 1440 px with zero API calls.
- Local production-build E2E passed across all 37 modules; CI #383 passed all four jobs. This adds initial-screen tab-order evidence; it does not prove manual screen-reader, contrast, every modal state, operational workflows, or final technical acceptance.


### M09 local form validation — 22/12/2026

- The M09 demonstration form now refuses an incomplete local draft unless service, candidate status, and administrative result are selected. Inline error text is linked to each missing control with `aria-describedby`/`aria-invalid`; `aria-required` marks this local demonstration requirement only.
- Focused Vitest: 6/6; M09–M12 browser E2E passed with blank-submit rejection followed by successful local submission. CI #385 passed all four jobs; no API requests or institutional records are created.
- M09 remains PARTIAL: candidate statuses/results and operational persistence, authorization, and institutional acceptance remain unproven.
