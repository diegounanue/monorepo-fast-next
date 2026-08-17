# Implementation Plan: Product List and Create Pages

**Branch**: `001-product-list-create` | **Date**: 2026-08-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-product-list-create/spec.md`

## Summary

Add a single `/products` page to `apps/web`: a Server Component that
SSR-fetches the catalog from the existing `GET /api/products` BFF endpoint
and renders it as a table, with an always-visible add-product form
(Client Component, using the constitution's mandated stack — `zod` +
`react-hook-form` + `react-query`) below/alongside it, submitting to the
existing `POST /api/products` endpoint. On a successful create, the form
calls Next.js's `router.refresh()` so the table reflects the new product
immediately, with no navigation and no full-page reload. No BFF changes
are required: both endpoints already exist.

## Technical Context

**Language/Version**: TypeScript 5.7, Next.js 15 (App Router), React 19, Node.js >= 20

**Primary Dependencies**: `@repo/ui` (extend with one new `TextField`
primitive), `@tanstack/react-query`, `react-hook-form`, `zod`,
`@hookform/resolvers` (zod resolver) — all new to `apps/web`; no BFF
dependency changes.

**Storage**: N/A for this feature — persistence is `apps/bff`'s existing
`InMemoryProductRepository`, unchanged by this plan.

**Testing**: Vitest + `@testing-library/react` for component/hook unit
tests (none of this exists in the repo yet — see Constitution Check below).
Integration tests for the web↔BFF seam exercise `apps/web/lib/bff-client.ts`
(`getProducts`/`createProduct`) against a real, in-process `apps/bff`
Fastify instance on an ephemeral port (no BFF mocking), per Principle II.
Full Server Component page rendering is out of scope for the automated
suite (Next.js 15 + Vitest has no first-class way to render async Server
Components); `quickstart.md` covers page-level behavior manually.

**Target Platform**: Server-rendered `/products` page (Node.js SSR
runtime) with a client-rendered add-product form island on the same page.

**Project Type**: Web microfrontend feature inside the existing monorepo —
frontend-only; the two BFF endpoints it depends on already exist.

**Performance Goals**: Page keeps Core Web Vitals budget from Principle IV
(LCP < 2.5s, CLS < 0.1, INP < 200ms) by keeping the table itself a Server
Component; only the add-product form is a Client Component, kept small.

**Constraints**: The list fetch uses `cache: "no-store"` (catalog content
is operator-mutable, not stable content) and is re-run via
`router.refresh()` immediately after a successful create — this is the
mechanism that satisfies FR-007/SC-004 (new product visible immediately,
no navigation, no stale data) without introducing a second, client-side
data path for the same list.

**Scale/Scope**: 1 route (`/products`), 1 new shared UI primitive, 1 new
data hook, 2 new client functions in the existing `lib/bff-client.ts`. No
new BFF endpoints, no new storage.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Code Quality | PASS | Uses the mandated stack (`zod`, `react-hook-form`, `react-query`) for the one non-trivial form and its server-state; no ad hoc validation/fetch/cache logic introduced. Shared lint/type-check configs apply unchanged. |
| II. Testing Standards (NON-NEGOTIABLE) | **GATE FAILS until addressed** | No test runner exists anywhere in this repo today (`apps/web` has zero test tooling). TDD cannot happen without one. Resolution, in scope for this plan: introduce Vitest + `@testing-library/react` in `apps/web` as the first task, before any feature code, so every subsequent task can follow red→green. Re-checked PASS below once this is accounted for in Phase 1. |
| III. User Experience Consistency | PASS (with one addition) | `packages/ui` currently has only `Button`/`Card` — no input primitive. Per this principle, a one-off styled `<input>` in `apps/web` is not acceptable; this plan adds a single reusable `TextField` (label + input + error message) to `packages/ui` instead, used by both fields on the add-product form. |
| IV. Performance Requirements | PASS | The table stays a Server Component fed by a direct SSR fetch (matches existing `UserProfilePanel` pattern in `apps/web`); the list is never fetched client-side — `router.refresh()` re-runs the same server fetch instead. `'use client'` is scoped to only the add-product form. |

**Re-check after Phase 1**: PASS. Phase 1 folds the Vitest + Testing
Library setup into the task sequence as the first deliverable (see
`quickstart.md`), so Principle II's gate is satisfied by construction
rather than deferred.

## Project Structure

### Documentation (this feature)

```text
specs/001-product-list-create/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md         # Phase 1 output (/speckit-plan command)
├── quickstart.md         # Phase 1 output (/speckit-plan command)
├── contracts/            # Phase 1 output (/speckit-plan command)
└── tasks.md              # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
apps/web/
├── app/
│   ├── providers.tsx                  # NEW - Client Component: React Query provider, wraps children
│   ├── layout.tsx                      # EDIT - wrap {children} in <Providers>
│   └── products/
│       ├── page.tsx                    # NEW - Server Component: SSR fetch + renders ProductTable and AddProductForm together (Story 1 + Story 2, single page)
│       ├── loading.tsx                 # NEW - Next.js route-level loading UI (FR-003)
│       ├── error.tsx                   # NEW - Next.js route-level error UI + retry via reset() (FR-003)
│       ├── product-table.tsx           # NEW - presentational: renders the product rows/empty state from a `products` prop (Story 1)
│       └── add-product-form.tsx        # NEW - 'use client': react-hook-form + zod + the mutation hook; on success calls router.refresh() (Story 2, FR-007)
├── lib/
│   ├── bff-client.ts                   # EDIT - add getProducts(), createProduct(), Product types
│   ├── product-schema.ts               # NEW - shared zod schema + inferred type for name/price
│   └── use-create-product.ts           # NEW - react-query useMutation wrapper around createProduct()

packages/ui/
└── src/
    ├── text-field.tsx                  # NEW - labeled input + field-level error message
    └── index.ts                        # EDIT - export TextField

apps/web/tests/ (or colocated *.test.ts(x) files, per Phase 1 decision in research.md)
├── products.integration.test.ts        # NEW - real in-process BFF: getProducts()/createProduct() seam, confirms a created product is returned by a subsequent list fetch
├── add-product-form.test.tsx           # NEW - validation + submit states, mocked mutation
└── product-schema.test.ts              # NEW - unit tests for the zod schema
```

**Structure Decision**: This is a frontend-only addition to the existing
`apps/web` App Router structure — one route, no new app, no new BFF route.
The list (`product-table.tsx`) and the create form (`add-product-form.tsx`)
are separate components composed by a single `page.tsx`, rather than
separate pages, per the clarified requirement that both live on one page.
This mirrors the same layering already used in `apps/bff`
(route/service/repository) on the frontend as page (route) / presentational
component (table) / form component + hook (client-state orchestration) /
`lib/bff-client.ts` (data access), with the one new cross-cutting UI
primitive placed in `packages/ui` rather than duplicated locally, per
Principle III.

## Complexity Tracking

*No constitution violations requiring justification.* The Testing Standards
gate finding above is a missing prerequisite being built as part of this
plan, not an accepted deviation.
