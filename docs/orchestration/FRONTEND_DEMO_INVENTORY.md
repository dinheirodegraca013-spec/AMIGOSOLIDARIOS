# Inventário do protótipo frontend — 2026-12-15T01:00:00Z

## Estado

Todas as 37 rotas têm telas demonstrativas dedicadas, integradas em `/prototype/m01` a `/prototype/m37`. A página `/prototype` lista os módulos. M05 possui uma jornada própria de recepção e formulários F01–F08. As demais telas têm componentes por módulo no diretório indicado abaixo. O checkpoint está publicado no Draft PR #2, commit `10640451f70670c6f7b0497dfc833165a07dbe30`; CI #109 concluiu parcialmente; Preview está READY e protegido.

Estas telas usam dados fictícios e estado local; não acessam APIs, banco, armazenamento nem contas institucionais. São um protótipo de navegação, não uma entrega operacional ou homologada.

| Módulo | Rota demonstrativa | Arquivo de tela |
| --- | --- | --- |
| M01 | `/prototype/m01` | `src/app/prototype/module-screens/m01.tsx` |
| M02 | `/prototype/m02` | `src/app/prototype/module-screens/m02.tsx` |
| M03 | `/prototype/m03` | `src/app/prototype/module-screens/m03.tsx` |
| M04 | `/prototype/m04` | `src/app/prototype/module-screens/m04.tsx` |
| M05 | `/prototype/m05` | `src/app/prototype/m05-reception-demo.tsx` |
| M06 | `/prototype/m06` | `src/app/prototype/module-screens/m06.tsx` |
| M07 | `/prototype/m07` | `src/app/prototype/module-screens/m07.tsx` |
| M08 | `/prototype/m08` | `src/app/prototype/module-screens/m08.tsx` |
| M09 | `/prototype/m09` | `src/app/prototype/module-screens/m09.tsx` |
| M10 | `/prototype/m10` | `src/app/prototype/module-screens/m10.tsx` |
| M11 | `/prototype/m11` | `src/app/prototype/module-screens/m11.tsx` |
| M12 | `/prototype/m12` | `src/app/prototype/module-screens/m12.tsx` |
| M13 | `/prototype/m13` | `src/app/prototype/module-screens/m13.tsx` |
| M14 | `/prototype/m14` | `src/app/prototype/module-screens/m14.tsx` |
| M15 | `/prototype/m15` | `src/app/prototype/module-screens/m15.tsx` |
| M16 | `/prototype/m16` | `src/app/prototype/module-screens/m16.tsx` |
| M17 | `/prototype/m17` | `src/app/prototype/module-screens/m17.tsx` |
| M18 | `/prototype/m18` | `src/app/prototype/module-screens/m18.tsx` |
| M19 | `/prototype/m19` | `src/app/prototype/module-screens/m19.tsx` |
| M20 | `/prototype/m20` | `src/app/prototype/module-screens/m20.tsx` |
| M21 | `/prototype/m21` | `src/app/prototype/module-screens/m21.tsx` |
| M22 | `/prototype/m22` | `src/app/prototype/module-screens/m22.tsx` |
| M23 | `/prototype/m23` | `src/app/prototype/module-screens/m23.tsx` |
| M24 | `/prototype/m24` | `src/app/prototype/module-screens/m24.tsx` |
| M25 | `/prototype/m25` | `src/app/prototype/module-screens/m25.tsx` |
| M26 | `/prototype/m26` | `src/app/prototype/module-screens/m26.tsx` |
| M27 | `/prototype/m27` | `src/app/prototype/module-screens/m27.tsx` |
| M28 | `/prototype/m28` | `src/app/prototype/module-screens/m28.tsx` |
| M29 | `/prototype/m29` | `src/app/prototype/module-screens/m29.tsx` |
| M30 | `/prototype/m30` | `src/app/prototype/module-screens/m30.tsx` |
| M31 | `/prototype/m31` | `src/app/prototype/module-screens/m31.tsx` |
| M32 | `/prototype/m32` | `src/app/prototype/module-screens/m32.tsx` |
| M33 | `/prototype/m33` | `src/app/prototype/module-screens/m33.tsx` |
| M34 | `/prototype/m34` | `src/app/prototype/module-screens/m34.tsx` |
| M35 | `/prototype/m35` | `src/app/prototype/module-screens/m35.tsx` |
| M36 | `/prototype/m36` | `src/app/prototype/module-screens/m36.tsx` |
| M37 | `/prototype/m37` | `src/app/prototype/module-screens/m37.tsx` |

## Validação local deste checkpoint

- Vitest: 1157/1157 em 94 arquivos.
- Testes focados M05/catálogo: 44/44; testes Node: 33/33.
- Biome: 40 arquivos do protótipo aprovados.
- TypeScript: aprovado.
- `npm run build -- --webpack`: aprovado; 69 rotas geradas, incluindo 37 páginas demonstrativas.

## Limites e pendências

- Nenhum módulo passa a ser considerado implementado, integrado ao backend ou homologado apenas por possuir essa tela.
- Persistência, APIs, permissões, validação de fluxos reais e critérios institucionais seguem por implementar/validar em cada módulo.
- CI #106 no commit anterior `55061f7` aprovou aplicação e Gitleaks, mas falhou ao iniciar Supabase local; testes de banco não rodaram. CI #109: aplicação e Gitleaks passaram; Supabase local falhou no startup com diagnóstico `unclassified`; etapas de banco foram ignoradas. Preview Vercel READY, protegido.
- Production, `main`, dados reais e acesso institucional não foram alterados.

## Verificação remota — 2026-12-15T01:10:00Z

- CI #109: aplicação SUCCESS e Gitleaks SUCCESS; Supabase local FAILURE_STARTUP (Docker disponível, diagnóstico `unclassified`); migrations/pgTAP/Auth/MFA/races não executaram. [Evidência](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49435075055).
- Vercel deployment `dpl_A8t4ujHUqSX32W13wTfF4moj7Eea`: READY, target Preview; Deployment Protection segue habilitada.

## Revalidação local — 2026-12-15T02:02:00Z

- Build `npm run build -- --webpack` aprovado após a auditoria; TypeScript terminou sem erros e foram geradas 69 páginas, incluindo /prototype e /prototype/m01 a /prototype/m37. M05 permanece na rota própria de recepção F01–F08.
- O protótipo é demonstrativo, sintético e sem persistência. Não foi feito teste clique-a-clique nesta revalidação.

## Preview do checkpoint 711e6c6 — 2026-12-15T02:09:00Z

- Projeto Vercel selecionado `amigosolidariosofc`: Preview READY, commit `711e6c62b1afd77eb8c8a439f0ce39c7bd70ed07`.
- Smoke por HTTP: `/prototype` 200 e catálogo M01–M37 presente; `/prototype/m05` 200 e F01–F08 presentes. Isso valida disponibilidade e conteúdo, não interação clique-a-clique.
## Reavaliação da estratégia por frentes — 2026-12-15T02:13:00Z

- **Telas dedicadas:** 37/37 (M01–M04 e M06–M37 em componentes próprios; M05 em fluxo especial). As 37 rotas são interativas em memória, conforme inspeção de código.
- **Jornadas comprovadas em navegador:** 0/37 nesta revisão. Smoke HTTP e build não substituem teste de teclado, foco, formulário e navegação real.
- **Backend:** existem 33 arquivos de rota API, com cobertura parcial concentrada na fundação, cadastros, recepção, fila, solicitações e encaminhamentos. O snapshot de módulos registra 6 IN_PROGRESS, 2 BLOCKED, 2 SPECIFIED e 27 PLANNED; nenhum integrado/testado/homologado.
- **Acessibilidade a validar:** foco inicial e retorno de foco nos diálogos; Escape e navegação por teclado ainda não foram comprovados.
- **Decisão operacional:** considerar concluída a construção do protótipo visual, não o front-end operacional. A próxima frente é integração incremental M01–M08 e desbloqueio do CI de banco. Manter M09–M37 navegáveis como prévia; criar APIs/persistência conforme dependências e requisitos homologados.
- **Agentes nesta revisão:** três revisores fizeram leituras independentes (cobertura visual, backend e QA); todos concluíram sem editar código.
- As metas de 24 horas para protótipo e 24–72 horas para backend permanecem estimativas de planejamento, sem throughput observado para sustentá-las.

## Interações verificadas — M01, M02 e M07 — 2026-12-15

- M01: inativar exemplo encerra seu vínculo local; reativar não o restaura; vínculo novo é uma ação separada. Teste de ciclo aprovado.
- M02: seletor D00-09 apresenta os pontos institucionais pendentes e mantém aplicação desabilitada. Testes de orientação e bloqueio aprovados.
- M07: sequência candidata avança sem ciclo e fica desabilitada ao final; filtro seleciona um registro compatível. Testes de filtro, transição e ausência de API aprovados.
- Validação conjunta: Vitest 5/5 focados, 1.141/1.141 total; Node 39/39; Biome 299 arquivos; typecheck e build de 69 rotas aprovados. Essas verificações demonstram apenas comportamento local das telas.

## Onda de interação e testes por módulo — 2026-12-15T03:22:38Z

- Foram verificados os fluxos de M01–M37. 36 módulos têm teste focal de interação; M31 foi revisado e já tinha controles de filtro/limpeza/estado vazio, sem teste novo nesta onda.
- Melhorias incluíram: M03 reuso da ficha fictícia para serviços múltiplos; M04 origem/indicação/serviço/canal separados; M05 limpeza de cadastro selecionado após nova busca; M09 registro de atendimento sintético; M13 seleção F04/F06 sem coleta; M28 correção de abas que ocultavam registros; e detalhes/filtros coerentes em outras telas.
- Vitest 1188/1188 (130 arquivos), Node 39/39, Biome 331, TypeScript, build (69 rotas) e diff-check passaram.
- Essas mudanças não conectam backend nem tornam módulos operacionais. CI #121: aplicação/Gitleaks SUCCESS; Supabase startup FAILURE; testes de banco ignorados.

## Checkpoint publicado — 2026-12-15T03:27:42Z

- Commit `1880199820d01f84aac1042941fe87c5a76aea75` no Draft PR #2. Preview lookup do projeto `amigosolidariosofc` retornou READY para este commit; não foi feita validação autenticada de ponta a ponta.
- CI #125: app/Gitleaks PASS; startup Supabase local falhou, então testes DB não executaram.
