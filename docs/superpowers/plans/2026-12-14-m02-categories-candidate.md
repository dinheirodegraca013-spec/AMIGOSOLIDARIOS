# Catálogo de categorias M02 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Explorar localmente o catálogo candidato de categorias M02 com histórico versionado e acesso estruturalmente fechado; não declarar aceite 02B.

**Architecture:** Tabela por unidade e histórico append-only guardados por triggers privados no PostgreSQL. Route Handlers verificam AAL2 e capacidade explícita; UI segue o padrão dos catálogos existentes, sem conceder acesso.

**Tech Stack:** Next.js 16 App Router, React, TypeScript, Supabase PostgreSQL/RLS, Vitest e pgTAP.

**Spec:** `docs/superpowers/specs/2026-12-14-m02-categories-candidate.md`

## Global Constraints

- Só usar schema e dados sintéticos na stack local.
- Sem mappings, atribuições, policies, GRANTs ou acesso institucional.
- Não inferir taxonomia, código, unicidade de nome, fonte, consumidor ou gestor/leitor.
- Não habilitar reativação até D00-09.
- Status e timestamps não definem vigência efetiva, retroatividade, retenção ou descarte.
- D00-03/09/14/16/18 seguem gates; não declarar 02B ou TC073 aceitos.
- API authorization-positive cases são mocks unitários; pgTAP deve confirmar que API/PUBLIC continuam sem acesso.

## Review Focus

- Bypass por unidade ou ausência de AAL2: exercitar 401/403 antes de consulta/escrita.
- OCC obsoleto: garantir 409 e ausência de segunda versão parcial.
- Autoria forjada: confirmar valores definidos pelo banco, não pelo payload.
- Reativação: preservar histórico e negar até decisão D00-09.
- Falha ao ler/gravar: UI mantém dados ocultos e nunca anuncia falso sucesso.

---

### Task 1: Schema e invariantes

**Files:** migration `20261214090000_sigs_categories_catalog_candidate.sql`; pgTAP `01q_config_categories_candidate.test.sql`.
- [x] Criar pgTAP primeiro e verificar RED contra migration ausente.
- [x] Implementar tabela, histórico e triggers privados; manter ACL/policies fechadas.
- [x] Aplicar somente à stack local e validar: pgTAP focado 31/31; suíte completa 534/534 em 24 arquivos, sem acesso API.

### Task 2: API candidata

**Files:** `src/app/api/units/[unitId]/categories/route.ts` e `[categoryId]/route.ts` com testes.
- [x] Escrever testes com mock para autorização positiva candidata e testes negativos de sessão, escopo e payload.
- [x] Verificar RED; implementar GET/POST/PATCH fail-closed, com read behavior claramente candidato.
- [x] Testes focados: 10/10; Biome nos quatro arquivos da API passou. A typecheck foi executada e segue bloqueada por um erro de narrowing da UI que o agente principal está corrigindo.

### Task 3: Interface e integração

**Files:** página/catálogo de categorias, lista de unidades e guard de call sites com testes.
- [ ] Fixar comportamento de bloqueio/erro antes da implementação.
- [ ] Incluir navegação e formulário somente para capacidades retornadas pela API; não implementar consumidor downstream.
- [ ] Rodar testes focados, lint, typecheck, build e revisão do diff.
- [ ] Commitar somente arquivos desta feature.
