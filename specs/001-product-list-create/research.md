# Research: Product List and Create Pages

## Decision: Server Actions vs. client fetch for the add-product submission

**Decision**: Client-side `fetch` (via `react-query`'s `useMutation`), not a
Next.js Server Action.

**Rationale**: The constitution's Principle I mandates `react-query` for
server-state in `apps/web`/`apps/checkout` and explicitly forbids
introducing hand-rolled fetch/loading/error logic where it already covers
the case. A Server Action would need its own pending/error state handling
(`useTransition` or similar) that duplicates exactly what `useMutation`
already provides, and it would sidestep the mandated library rather than
use it. The BFF (`apps/bff`) already has CORS enabled for
`http://localhost:3000`, and `apps/web`'s existing `lib/bff-client.ts`
pattern already does typed `fetch` calls to the BFF — a mutation function in
the same file, called from a `useMutation`, is a direct extension of an
established pattern, not a new one.

**Alternatives considered**:
- *Server Action calling the BFF*: rejected — bypasses the mandated
  react-query stack and reintroduces hand-rolled pending/error state.
- *Server Action writing directly to storage*: not applicable — storage is
  owned by `apps/bff`, and the BFF boundary must stay the only write path
  (matches the existing repository/service layering in `apps/bff`).

## Decision: How the table reflects a newly created product without navigation or reload

**Decision**: The add-product form's mutation calls Next.js's
`router.refresh()` (from `next/navigation`) on success, which re-runs the
`/products` Server Component's data fetch in place and re-renders the
table with the new product — no navigation, no full-page reload, and no
second client-side data path for the list.

**Rationale**: The clarified spec (FR-004, FR-007, SC-004) requires a
single page where the table and the always-visible add-product form
coexist, and where a successful create is reflected in the table
immediately without navigating away or reloading. `router.refresh()` is
the App Router's purpose-built primitive for exactly this: re-fetch the
current route's server data and re-render, while staying on the same page
and preserving client-side state elsewhere on the page (e.g., the form's
own local state). It lets the list keep behaving as plain SSR (Principle
IV's preference) while the mutation still goes through `react-query`
(Principle I's mandate for server-state/mutations) — the two concerns
don't need to share a data-fetching mechanism.

**Alternatives considered**:
- *Client-side `react-query` cache for the list, with `HydrationBoundary`
  seeding it from the SSR fetch, and the mutation invalidating that query*:
  rejected — works, but turns the table into a Client Component subscribed
  to a query cache, adding a second way the list's data can be fetched
  (initial SSR fetch and its own client-side `useQuery`) for no behavioral
  gain over `router.refresh()`, and is more machinery than a single-page
  add-then-see-it-listed flow needs (YAGNI).
- *Optimistic local state update (prepend the submitted values to a
  client-held array immediately on submit)*: rejected — would show a
  product before the server has actually assigned it an `id` and
  persisted it, and risks the UI diverging from what's actually stored if
  the request fails after the optimistic update rendered.

## Decision: Route-level `loading.tsx` / `error.tsx` vs. hand-rolled loading/error state

**Decision**: Use Next.js App Router's file-based `loading.tsx` and
`error.tsx` conventions for the `/products` route instead of client-side
loading/error state.

**Rationale**: FR-003 requires a loading indication and a retryable error
state while the list page fetches from the BFF. Next's route-level
`loading.tsx` gives a Suspense-driven loading UI for free, and `error.tsx`
is a Client Component boundary that receives a `reset()` function — exactly
the "retry" behavior FR-003 asks for — with no custom hook or state needed.
This keeps the list page a pure Server Component and avoids inventing a
retry mechanism the framework already provides.

**Alternatives considered**:
- *Client Component with `useState` for loading/error*: rejected — would
  force the whole list page to be a Client Component, working against
  Principle IV's SSR preference, and duplicates what `loading.tsx`/`error.tsx`
  already do.

## Decision: SSR caching strategy for the product list

**Decision**: `fetch(..., { cache: "no-store" })` for the products list,
not `next: { revalidate: N }`. Paired with `router.refresh()` after a
successful create (see the decision above), this means every render of the
list — first load or post-create — always reflects current BFF state.

**Rationale**: `SC-004` requires a newly created product to be visible
immediately, with no stale data. The existing `lib/bff-client.ts` pattern
(`getUserProfile`) uses `revalidate: 30` because a user's fiscal status
changes rarely; the product catalog here is operator-mutable and expected
to change right before a user might view it (create → immediately check the
list), so ISR's staleness window is the wrong tool. Principle IV's
"SSR/ISR appropriate to the content's volatility" is satisfied by choosing
SSR-per-request (no cache) for this specific volatile content, not by
defaulting to ISR everywhere.

**Alternatives considered**:
- *ISR with short revalidate window*: rejected — still allows a window
  where a just-created product is missing, which SC-004 rules out.
- *Client-side fetch with react-query on the list page*: rejected — would
  make the list page a Client Component, against Principle IV; SSR-per-request
  fully satisfies freshness without paying that cost.

## Decision: Where the new input primitive lives

**Decision**: Add one `TextField` component (label + input + field error) to
`packages/ui`, not a one-off styled `<input>` inside `apps/web`.

**Rationale**: Principle III requires all user-facing UI to come from
`packages/ui`; `packages/ui` currently only exports `Button` and `Card`.
Both form fields (name, price) need the same label/input/error shape, so one
small, reusable primitive avoids duplicating markup and keeps `apps/checkout`
able to reuse it later without copying code.

**Alternatives considered**:
- *Two bespoke `<input>` elements in `add-product-form.tsx`*: rejected —
  violates Principle III directly and would need re-justifying per
  Governance.

## Decision: Test runner

**Decision**: Vitest + `@testing-library/react` + `@testing-library/jest-dom`,
added to `apps/web` (and reused by `packages/ui` if/when it needs component
tests).

**Rationale**: The repository has no test runner configured anywhere today.
Vitest is the standard choice for a Vite-less but ESM/TypeScript-native
Next.js 15 + React 19 stack in a Turborepo, integrates with `tsconfig`
path aliases (`@/*`) already defined in `apps/web/tsconfig.json`, and needs
no additional bundler config. This is a prerequisite the plan must supply,
not a deferred concern — Principle II is NON-NEGOTIABLE.

**Alternatives considered**:
- *Jest*: rejected — heavier ESM/TypeScript configuration in a Next 15 +
  React 19 + pnpm workspace setup than Vitest, with no offsetting benefit
  here.

## Decision: Integration-test strategy for the web↔BFF seam

**Decision**: The integration test starts the real `apps/bff` app
(`buildApp()` from `apps/bff/src/app.ts`) in-process on an ephemeral port for
the duration of the test, and `apps/web`'s test issues real HTTP requests
against it — no mocking of the BFF.

**Rationale**: Principle II forbids mocking the BFF in integration tests.
`apps/bff`'s `InMemoryProductRepository` has no external dependency (no real
database), so booting the actual Fastify instance in-process is cheap and
fully real — it is the same code that runs in production, just not
network-isolated into a separate process. This test exercises
`lib/bff-client.ts`'s functions directly rather than rendering the
`/products` Server Component tree: Next.js 15 + Vitest has no first-class
way to render an async Server Component today, so full-page rendering
(table + form together, post-`router.refresh()` behavior) is verified
manually via `quickstart.md` instead of in the automated suite.

**Alternatives considered**:
- *Mocking `fetch` with MSW*: rejected — is exactly the "mocking the BFF"
  Principle II disallows for integration tests.
- *Spawning `apps/bff` as a child process via its `dev`/`start` script*:
  viable but heavier (process lifecycle, port coordination) than an
  in-process `buildApp()` call for no added fidelity, given the BFF has no
  real external dependency to isolate.
