# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A MarTech/acquisition platform monorepo: two Next.js microfrontends plus a BFF, managed with pnpm workspaces and Turborepo.

- `apps/web` — public SEO landing site (port 3000)
- `apps/checkout` — interactive checkout/form flow (port 3001)
- `apps/bff` — Fastify + TypeScript backend-for-frontend (port 4000), fronting upstream microservices
- `packages/ui` — shared React component library (`@repo/ui`)
- `packages/typescript-config`, `packages/eslint-config` — shared base configs

The authoritative project rules live in `.specify/memory/constitution.md` (managed via the speckit skills — `speckit-specify`, `speckit-plan`, `speckit-tasks`, `speckit-implement`, etc.). Read it before making any non-trivial change; it is more specific than this file and wins on conflict. Key points, current as of constitution v1.2.0:

- **No heavy ORM in the BFF.** Repository pattern over raw queries/lightweight query builder only (see `apps/bff/src/repositories/`).
- **One standardized stack for forms/validation/server-state in `web` and `checkout`**: `zod` for schemas, `react-hook-form` for non-trivial forms, `@tanstack/react-query` for server-state. Don't hand-roll these.
- **All user-facing UI comes from `packages/ui`.** No one-off components duplicated inside an app without explicit justification.
- **Design tokens live in `apps/web/app/globals.css`** (`--color-*`, `--font-*`, `--space-*`, `--radius-*`). No hardcoded hex/px/font values in `web`, `checkout`, or `packages/ui` where a token exists.
- **TDD is non-negotiable**: write a failing test before implementation code, for every feature/bugfix.
- `apps/web` must meet Core Web Vitals thresholds (LCP < 2.5s, CLS < 0.1, INP < 200ms); prefer SSR/ISR over client-side fetching for content fetched in Server Components.

## Commands

Run from the repo root (Turborepo fans out to workspaces; pnpm is the package manager, pinned to `pnpm@11.6.0`).

```
pnpm dev            # turbo run dev — all apps, persistent/non-cached
pnpm build          # turbo run build
pnpm lint           # turbo run lint (eslint --max-warnings 0 per workspace)
pnpm check-types    # turbo run check-types (tsc --noEmit per workspace)
```

Per-workspace (use `pnpm --filter <name> <script>`, or `cd` into the workspace):

```
pnpm --filter bff dev            # tsx watch src/server.ts
pnpm --filter bff build          # tsc -p tsconfig.json -> dist/
pnpm --filter bff start          # node dist/server.js

pnpm --filter web dev            # next dev --port 3000
pnpm --filter web test           # vitest run
pnpm --filter checkout dev       # next dev --port 3001
```

Vitest (in `apps/web`) has no filter/watch script wired up; run `vitest run <path>` or `vitest <path>` directly inside `apps/web` for a single test file. Tests live in `apps/web/tests/` (not colocated) and are picked up via `apps/web/vitest.config.ts` (`tests/**/*.test.{ts,tsx}`, jsdom environment, `@/` alias to the app root).

`packages/ui` and the config packages have no build step — they're consumed directly as TypeScript source via `workspace:*` and each app's own bundler/tsc.

## Architecture

### Request flow

Next.js Server Components in `apps/web`/`apps/checkout` call the BFF over plain `fetch` (see `apps/web/lib/bff-client.ts`) — no generated client, no ORM on either side. `BFF_URL` env var controls the target (defaults to `http://localhost:4000`). Reads use `cache: "no-store"` or a `next: { revalidate }` window depending on volatility; writes go through `@tanstack/react-query` mutations from Client Components, then call `router.refresh()` to re-run the Server Component fetch rather than mutating client-side cache by hand.

### BFF internal layering (`apps/bff/src/`)

Fastify app assembled in `app.ts` (CORS, error-handler plugin, then one `app.register(...)` per route module) and started from `server.ts`. Each feature follows the same three-layer split:

- `routes/*.route.ts` — Fastify route registration, wires request/reply to a service instance
- `services/*.service.ts` — business logic, depends on a repository *interface*, not a concrete implementation
- `repositories/*.repository.ts` — defines the repository interface + an in-memory implementation; this is the seam where a real HTTP client to an upstream microservice or a query-builder-backed store replaces the in-memory stub
- `types/*.types.ts` — shared request/response/domain types for that feature

`plugins/error-handler.ts` centralizes error responses and the 404 handler; don't add per-route try/catch for generic error shaping.

### `apps/web` products feature (reference implementation for the standardized stack)

`app/products/page.tsx` is a Server Component that fetches via `bff-client.ts` and renders `ProductTable` (list) and `AddProductForm` (mutation) side by side per the current spec (`specs/001-product-list-create/`). `AddProductForm` is a Client Component composing `zod` (`lib/product-schema.ts`) + `react-hook-form` (via `@hookform/resolvers/zod`) + `@repo/ui` primitives + `useCreateProduct` (`lib/use-create-product.ts`, a thin `@tanstack/react-query` `useMutation` wrapper around `bff-client.ts`). `app/providers.tsx` wraps the app in a single `QueryClientProvider`. New forms/mutations in `web` or `checkout` should follow this same shape rather than introducing alternative state/fetch patterns.

### `packages/ui`

Barrel-exported from `src/index.ts`; each component is a single file (`button.tsx`, `card.tsx`, `text-field.tsx`) exporting the component and its props type. Add new shared components here, not inline in an app.

### Turborepo task graph

`turbo.json` defines `build` and `check-types` as depending on the same task in workspace dependencies (`^build`, `^check-types`) — `packages/ui` and the config packages type-check before the apps that consume them. `dev` is uncached and persistent (long-running watchers). `lint` has no cross-workspace dependency.

### Spec-driven feature work

Features are specified under `specs/<NNN-slug>/` (spec.md, plan.md, data-model.md, tasks.md, etc.) using the speckit skills, and must be checked against `.specify/memory/constitution.md` before merge. When picking up in-progress spec work, read the relevant `specs/<feature>/` directory first — it contains clarified requirements and acceptance criteria that supersede any inference from the code alone.
