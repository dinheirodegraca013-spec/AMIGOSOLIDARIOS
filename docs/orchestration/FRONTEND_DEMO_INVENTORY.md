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

## Verificação remota — 2026-12-15T01:10:00Z

- CI #109: aplicação SUCCESS e Gitleaks SUCCESS; Supabase local FAILURE_STARTUP (Docker disponível, diagnóstico `unclassified`); migrations/pgTAP/Auth/MFA/races não executaram. [Evidência](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49435075055).
- Vercel deployment `dpl_A8t4ujHUqSX32W13wTfF4moj7Eea`: READY, target Preview; Deployment Protection segue habilitada.
