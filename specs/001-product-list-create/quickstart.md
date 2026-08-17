# Quickstart: Product List and Create Pages

Validation guide for this feature once implemented. Not implementation
code — see `plan.md` for the file list and `/speckit-tasks` for the task
breakdown.

## Prerequisites

- Node.js >= 20, pnpm installed, repo dependencies installed
  (`pnpm install` at the repo root).
- New dependencies added to `apps/web` as part of this feature:
  `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`,
  and dev dependencies `vitest`, `@testing-library/react`,
  `@testing-library/jest-dom`, `jsdom` (or the framework's chosen DOM
  environment).

## Running the app end-to-end

1. From the repo root: `pnpm dev` (starts `apps/bff` and `apps/web`
   together via Turborepo).
2. Open `http://localhost:3000/products`.
   - **Expected**: a single page showing the seeded catalog table
     (`Teclado Mecánico`, `Mouse Inalámbrico` — name and price each) with
     the add-product form always visible alongside it (FR-001, FR-004).
3. Stop `apps/bff` and reload `/products`.
   - **Expected**: an error state with a retry option, not a blank/crashed
     page (FR-003).
4. Restart `apps/bff` and reload `/products`.
5. In the always-visible form, submit with an empty name and a negative
   price.
   - **Expected**: field-level errors for both fields; nothing is sent to
     the BFF (FR-005, FR-006, SC-003).
6. In the same form, submit a valid name and price (e.g., `Auriculares`,
   `120`).
   - **Expected**: no navigation and no full-page reload; the table on the
     same page now includes the new product (FR-007, SC-004).
7. Double-click the submit button on a valid submission.
   - **Expected**: exactly one product is created, not two (FR-009).

## Running the automated tests

From the repo root or `apps/web`:

```bash
pnpm --filter web test
```

**Expected suites**:
- `product-schema.test.ts` — unit tests for the zod schema (valid/invalid
  name, price boundary cases, the 2-decimal-places rule).
- `add-product-form.test.tsx` — form renders, shows validation errors,
  submits once, shows a recoverable error on a failed mutation.
- `products.integration.test.ts` — starts the real `apps/bff` app
  in-process on an ephemeral port (see `research.md`), then calls
  `lib/bff-client.ts`'s `getProducts()`/`createProduct()` against it with
  real HTTP (no mocking), confirming a created product is present in a
  subsequent `getProducts()` call. Full page rendering (table + form
  together, `router.refresh()` behavior) is validated manually via steps
  2–7 above, not by this automated suite.

## Success criteria mapping

| Success Criterion | How this quickstart validates it |
|---|---|
| SC-001 (catalog visible within 2s) | Manual check in step 2; not asserted by automated tests (no perf harness in this feature's scope). |
| SC-002 (add a product in under 30s) | Manual check in step 6. |
| SC-003 (100% invalid submissions rejected) | Step 5 manually; `product-schema.test.ts` and `add-product-form.test.tsx` automate it. |
| SC-004 (new product visible immediately, no navigation, no stale data) | Step 6 manually; `products.integration.test.ts` automates the underlying create-then-list seam. |
