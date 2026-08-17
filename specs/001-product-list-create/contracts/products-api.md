# Contract: Products API (existing, `apps/bff`)

This feature depends on two BFF endpoints that already exist and are not
modified by this plan. Documented here as the contract `apps/web` codes
against.

Source: `apps/bff/src/routes/product.route.ts`,
`apps/bff/src/services/product.service.ts`,
`apps/bff/src/repositories/product.repository.ts`.

## `GET /api/products`

Used by: `apps/web/app/products/page.tsx` (Server Component, SSR) — on
initial load and again every time it re-runs via `router.refresh()` after
a successful create.

**Request**: no parameters, no body.

**Response** `200 OK`:

```json
[
  { "id": 1, "nombre": "Teclado Mecánico", "precio": 80 },
  { "id": 2, "nombre": "Mouse Inalámbrico", "precio": 45 }
]
```

- Always an array (possibly empty — drives FR-002's empty state).
- Field names are `nombre`/`precio` (Spanish), not `name`/`price`; the
  `apps/web` client types (`lib/bff-client.ts`) must match this exactly, not
  translate it.

**Error behavior**: any non-2xx or network failure is surfaced to the
`/products` route's `error.tsx` boundary (FR-003).

## `POST /api/products`

Used by: `apps/web/lib/use-create-product.ts` (via `react-query`'s
`useMutation`), called from `add-product-form.tsx` — on the same
`/products` page as the table, not a separate route.

**Request** body:

```json
{ "nombre": "string, non-empty", "precio": "number, > 0" }
```

- No `id` field — the server assigns it.

**Response** `201 Created`:

```json
{ "id": 3, "nombre": "string", "precio": 0 }
```

**Error behavior**:
- The BFF does not currently return structured validation errors for a bad
  body (see `product.route.ts`) — client-side zod validation (FR-005/FR-006)
  is the primary defense, and is expected to prevent invalid submissions
  from ever reaching this endpoint (SC-003).
- Any non-2xx or network failure during submission surfaces as the
  form's recoverable error state (FR-008) without discarding entered values.
- FR-009 (no duplicate creation from a double submit) is satisfied in
  `add-product-form.tsx` by disabling the submit control while
  `useCreateProduct`'s mutation is pending (`useMutation`'s `isPending`),
  not by any behavior of this endpoint itself — the BFF has no
  idempotency key and will happily create two products if called twice.
- On success, the caller triggers `router.refresh()` (see `research.md`)
  to re-fetch `GET /api/products` and update the table — this endpoint's
  response itself is not used to update the visible list directly.
