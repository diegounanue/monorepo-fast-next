---
description: "Task list template for feature implementation"
---

# Tasks: Product List and Create Pages

**Input**: Design documents from `/specs/001-product-list-create/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/products-api.md, quickstart.md

**Tests**: Included — Principle II (Testing Standards, NON-NEGOTIABLE) mandates TDD for every feature; tests must be written first and confirmed to fail before the corresponding implementation task.

**Organization**: Tasks are grouped by user story (US1 = Browse the product catalog, US2 = Add a new product) so each can be implemented and validated independently, per spec.md's priorities.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: Which user story this task belongs to (US1, US2)
- File paths are exact and relative to the repository root

## Path Conventions

Frontend-only feature inside the existing Turborepo — all new/edited files live in `apps/web/` and `packages/ui/`, matching the structure in `plan.md`. No `apps/bff` changes.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Bring in the constitution-mandated stack and the test runner this repo doesn't have yet.

- [X] T001 Add `zod`, `react-hook-form`, `@hookform/resolvers`, `@tanstack/react-query` as dependencies in `apps/web/package.json` and install
- [X] T002 [P] Add `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` as dev dependencies in `apps/web/package.json` and install
- [X] T003 [P] Create `apps/web/vitest.config.ts` (jsdom environment, resolves the `@/*` path alias already defined in `apps/web/tsconfig.json`)
- [X] T004 [P] Add a `"test": "vitest run"` script to `apps/web/package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The one piece of shared ground both stories build on — the client-side shape of a Product, matching `apps/bff`'s actual field names.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Define `Product`/`NewProduct` client types in `apps/web/lib/bff-client.ts` (`{ id, nombre, precio }`, matching `apps/bff/src/types/product.types.ts` exactly — do not translate field names to English, per `contracts/products-api.md`)

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Browse the product catalog (Priority: P1) 🎯 MVP

**Goal**: A visitor opens `/products` and sees every product's name and price, with clear empty/loading/error states — no add-product capability required yet.

**Independent Test**: Open `/products` with an empty catalog, then with several products; every product's name and price is visible and accurate. Stop `apps/bff` and confirm an error state with retry instead of a blank page.

### Tests for User Story 1 ⚠️

> Write these tests FIRST, run them, and confirm they FAIL before starting implementation below.

- [X] T006 [P] [US1] Integration test in `apps/web/tests/products.integration.test.ts`: start the real `apps/bff` app (`buildApp()`) in-process on an ephemeral port, call `getProducts()` against it, assert it returns the seeded catalog (per `research.md`'s no-mocking decision)
- [X] T007 [P] [US1] Component test in `apps/web/tests/product-table.test.tsx`: renders one row per product with name and price; renders an empty-state message when given zero products (FR-001, FR-002)

### Implementation for User Story 1

- [X] T008 [US1] Add `getProducts()` to `apps/web/lib/bff-client.ts`, calling `GET /api/products` (depends on T005)
- [X] T009 [P] [US1] Create `apps/web/app/products/product-table.tsx`: presentational component rendering the product rows or the empty-state message from a `products` prop (FR-001, FR-002)
- [X] T010 [US1] Create `apps/web/app/products/page.tsx`: Server Component that calls `getProducts()` with `cache: "no-store"` and renders `<ProductTable products={products} />` (depends on T008, T009)
- [X] T011 [P] [US1] Create `apps/web/app/products/loading.tsx`: route-level loading UI (FR-003)
- [X] T012 [P] [US1] Create `apps/web/app/products/error.tsx`: Client Component error boundary with a retry action via `reset()` (FR-003)

**Checkpoint**: `/products` is a fully functional, independently deployable read-only catalog page.

---

## Phase 4: User Story 2 - Add a new product (Priority: P2)

**Goal**: The same `/products` page also shows an always-visible add-product form; a valid submission is reflected in the table immediately, with no navigation or reload; invalid or failed submissions show recoverable, field-level errors without losing entered values.

**Independent Test**: On `/products`, submit the form with invalid values (empty name, negative price) and confirm field-level errors with no request sent. Submit valid values and confirm the new product appears in the table with no navigation. Double-submit a valid entry and confirm only one product is created.

### Tests for User Story 2 ⚠️

> Write these tests FIRST, run them, and confirm they FAIL before starting implementation below.

- [X] T013 [P] [US2] Unit tests in `apps/web/tests/product-schema.test.ts` for the zod schema: rejects empty name, rejects non-positive/non-numeric price, rejects a price with more than 2 decimal places, accepts a valid name/price pair (FR-005, Edge Cases)
- [X] T014 [P] [US2] Component test in `apps/web/tests/add-product-form.test.tsx`: shows field-level errors on invalid submit without clearing other fields (FR-006); disables the submit control while the mutation is pending, preventing a second submission (FR-009); shows a recoverable error state on a failed mutation without discarding entered values (FR-008) — mock the mutation for this test
- [X] T015 [US2] Extend `apps/web/tests/products.integration.test.ts` (from T006): call `createProduct()` against the real in-process BFF, then call `getProducts()` again and assert the new product is present (depends on T006; contracts/products-api.md)

### Implementation for User Story 2

- [X] T016 [US2] Add `createProduct()` to `apps/web/lib/bff-client.ts`, calling `POST /api/products` (depends on T005, T008 — same file as US1's `getProducts()`)
- [X] T017 [P] [US2] Create `apps/web/lib/product-schema.ts`: zod schema for `{ nombre, precio }` per `data-model.md` (non-empty name; positive price; at most 2 decimal places)
- [X] T018 [US2] Create `apps/web/lib/use-create-product.ts`: `react-query` `useMutation` wrapper around `createProduct()` (depends on T016)
- [X] T019 [P] [US2] Create `packages/ui/src/text-field.tsx`: labeled input with a field-level error message (Principle III)
- [X] T020 [US2] Export `TextField` from `packages/ui/src/index.ts` (depends on T019)
- [X] T021 [P] [US2] Create `apps/web/app/providers.tsx`: Client Component wrapping `children` in a `QueryClientProvider`
- [X] T022 [US2] Edit `apps/web/app/layout.tsx` to wrap `{children}` in `<Providers>` (depends on T021)
- [X] T023 [US2] Create `apps/web/app/products/add-product-form.tsx`: `'use client'` component using `react-hook-form` + the zod schema (via `@hookform/resolvers/zod`) + `useCreateProduct`; on success calls `router.refresh()` (from `next/navigation`); disables submit while the mutation is pending (depends on T017, T018, T020, T022)
- [X] T024 [US2] Edit `apps/web/app/products/page.tsx` to render `<AddProductForm />` alongside `<ProductTable />` (depends on T010, T023)

**Checkpoint**: `/products` now supports both browsing and adding, on one page, with the table always reflecting the current catalog.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Repo-wide checks that span both stories.

- [X] T025 [P] Run `pnpm lint` and `pnpm check-types` for `apps/web` and `packages/ui` and fix any violations
- [ ] T026 Run the manual validation steps in `quickstart.md` end-to-end against `pnpm dev`
- [X] T027 [P] Verify `TextField` and the product table meet Principle III's accessibility bar (label/input association, error messages announced to assistive tech)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS both user stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion only
- **User Story 2 (Phase 4)**: Depends on Foundational completion; T015 depends on T006 (US1's test file) and T024 depends on T010 (US1's page) — both are the intentional "integrate with US1" points; everything else in US2 is independent of US1's internals
- **Polish (Phase 5)**: Depends on both user stories being complete

### Within Each User Story

- Tests (T006-T007, T013-T015) written and confirmed failing before their corresponding implementation tasks
- `lib/bff-client.ts` additions (T008, T016) before anything that calls them
- `product-schema.ts`/`use-create-product.ts`/`TextField` export (T017, T018, T020) before `add-product-form.tsx` (T023)
- `providers.tsx` + `layout.tsx` wiring (T021-T022) before `add-product-form.tsx` (T023), since the mutation hook needs `QueryClientProvider` in the tree
- `page.tsx` (T010) exists before US2 edits it (T024)

### Parallel Opportunities

- T002, T003, T004 (Setup) in parallel once T001 lands
- T006, T007 (US1 tests) in parallel
- T009, T011, T012 (US1 implementation) in parallel once T008 lands
- T013, T014 (US2 tests) in parallel
- T017, T019, T021 (US2 implementation) in parallel once Foundational is done
- T025, T027 (Polish) in parallel

---

## Parallel Example: User Story 1

```bash
# Tests together:
Task: "Integration test for getProducts() in apps/web/tests/products.integration.test.ts"
Task: "Component test for product-table.tsx in apps/web/tests/product-table.test.tsx"

# Implementation, once getProducts() exists:
Task: "Create apps/web/app/products/product-table.tsx"
Task: "Create apps/web/app/products/loading.tsx"
Task: "Create apps/web/app/products/error.tsx"
```

## Parallel Example: User Story 2

```bash
# Tests together:
Task: "Unit tests for the zod schema in apps/web/tests/product-schema.test.ts"
Task: "Component test for add-product-form.tsx in apps/web/tests/add-product-form.test.tsx"

# Implementation, once Foundational is done:
Task: "Create apps/web/lib/product-schema.ts"
Task: "Create packages/ui/src/text-field.tsx"
Task: "Create apps/web/app/providers.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: run T006-T007, confirm `/products` shows the catalog with correct empty/loading/error states
5. Deploy/demo the read-only catalog if ready

### Incremental Delivery

1. Setup + Foundational → foundation ready
2. User Story 1 → test independently → deploy/demo (MVP: browse-only catalog)
3. User Story 2 → test independently → deploy/demo (full feature: browse + add, one page)
4. Polish

## Notes

- [P] tasks = different files, no dependency on an incomplete task
- Tests are mandatory here (Principle II, NON-NEGOTIABLE), not optional — write and run them before the implementation task they gate
- Commit after each task or logical group
- Stop at either checkpoint to validate a story independently before continuing
