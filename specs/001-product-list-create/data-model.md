# Data Model: Product List and Create Pages

## Product

Represents an item in the catalog. Owned and persisted by `apps/bff`
(`InMemoryProductRepository`); this feature only consumes it through the
existing BFF contracts.

| Field    | Type   | Required | Notes |
|----------|--------|----------|-------|
| `id`     | number | yes (server-assigned) | Never supplied by the client; assigned by `apps/bff` on create. |
| `nombre` | string | yes | Non-empty after trimming (FR-005). Maps to "name" in the spec. |
| `precio` | number | yes | Positive (`> 0`) (FR-005). At most 2 decimal places (Edge Cases: reject 3+ decimals, no silent rounding). |

Matches the existing BFF type (`apps/bff/src/types/product.types.ts`):

```typescript
export interface Product {
  id: number;
  nombre: string;
  precio: number;
}
export type NewProduct = Omit<Product, "id">;
```

### Validation rules (`apps/web/lib/product-schema.ts`, zod)

- `nombre`: `z.string().trim().min(1, "El nombre es obligatorio")`
- `precio`: `z.number({ invalid_type_error: "El precio debe ser un número" })
  .positive("El precio debe ser mayor a 0")
  .refine(isAtMostTwoDecimals, "El precio admite hasta 2 decimales")`

This schema is the single source of truth for FR-005/FR-006/SC-003 on the
client; it is shared between the form (`react-hook-form` + `@hookform/resolvers/zod`)
and its unit test (`product-schema.test.ts`). It does not replace or
duplicate any BFF-side validation — the BFF's `product.route.ts` remains
the authority for what is actually persisted.

### State / lifecycle

`Product` has no state machine in this feature — it is created once
(via `POST /api/products`) and then only ever read (via `GET /api/products`).
No update or delete transitions exist (Assumptions in spec.md explicitly
excludes them).

### Relationships

None. Products are independent, flat records; this feature introduces no
new entity beyond `Product`.
