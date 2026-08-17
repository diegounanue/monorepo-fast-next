<!--
Sync Impact Report
- Version change: 1.1.0 → 1.2.0
- Modified principles:
  - III. User Experience Consistency — expanded with a mandated design-token
    source of truth (`apps/web/app/globals.css`) for color, typography,
    spacing, and radius across apps/web, apps/checkout, and packages/ui.
- Added sections: none
- Removed sections: none
- Templates requiring follow-up: none checked in this repo under .specify/templates/
  beyond constitution-template.md itself; re-check plan/spec/tasks templates for
  alignment the next time they are edited.
- Deferred placeholders: none
-->

# Martech Monorepo Constitution

## Core Principles

### I. Code Quality
All code MUST pass the shared lint and type-check configs
(`packages/eslint-config`, `packages/typescript-config`) before merge; a package
MUST NOT weaken or bypass these baselines without an explicit, documented
justification. TypeScript strict mode is mandatory across every app and
package; any use of `any` requires an inline comment explaining why a precise
type is not possible. Each module MUST have a single, clear responsibility;
logic duplicated across `apps/web`, `apps/checkout`, and `apps/bff` MUST be
extracted into a shared package instead of copy-pasted.

In `apps/web` and `apps/checkout`, form handling, input validation, and
server-state (fetching, caching, mutations) MUST follow one standardized
stack: `zod` for schema validation, `react-hook-form` for forms with
non-trivial field state or validation, and `react-query` for server-state.
`react-hook-form` MAY be skipped for a form simple enough to need no field-
level state or validation (e.g., a single static field); `zod` and
`react-query` MUST still be used wherever validation or server-state exists.
Ad hoc validation, hand-rolled form state, or custom fetch/caching logic MUST
NOT be introduced when these libraries already cover the case.

Rationale: the shared configs exist specifically to keep three independently
deployable apps consistent. Drift at this level compounds across every future
feature and is expensive to unwind later. The same applies to forms,
validation, and data-fetching: `web` and `checkout` both handle user input and
remote data, and without one shared stack for these, the two microfrontends
will re-implement the same problem differently, undermining the
no-duplication rule above and Principle III's consistency requirement.

### II. Testing Standards (NON-NEGOTIABLE)
Test-Driven Development is mandatory: for every new feature or bugfix, a
failing test is written and observed to fail before implementation code is
written. Every public contract — BFF HTTP endpoints, `packages/ui` component
props, shared utility functions — MUST have automated tests covering both
success and failure paths. Integration tests are required at every seam where
a Next.js app calls the BFF, and where the BFF calls an upstream
microservice, since these are the points most likely to break silently.
Real data and real APIs are used in end-to-end and integration tests; mocking
is confined to unit tests of pure logic and to isolating genuine external
systems (e.g., third-party services) within integration tests.

Rationale: this platform is acquisition-critical — a public marketing site
plus a checkout flow — so a regression at the BFF boundary or in a shared
component's contract directly costs conversions, not just developer time.

### III. User Experience Consistency
All user-facing UI MUST be built from `packages/ui`; one-off styling or a
component duplicated locally inside `apps/web` or `apps/checkout` requires
explicit justification. Interaction patterns — forms, validation errors,
loading states, empty states — MUST be consistent between `apps/web` and
`apps/checkout`, since a single user journey can cross both microfrontends.
Interactive components MUST be keyboard-operable and MUST pass automated
accessibility checks before merge.

Color, typography, spacing, and border-radius MUST come from the shared
design tokens defined as CSS custom properties in `apps/web/app/globals.css`
(`--color-*`, `--font-*`, `--space-*`, `--radius-*`). Hard-coded hex colors,
font stacks, pixel/rem spacing, or radius values MUST NOT be introduced in
`apps/web`, `apps/checkout`, or `packages/ui` where an equivalent token
already exists; a new token is added to `globals.css` rather than inlined
locally. If `apps/checkout` does not yet load these tokens, it MUST consume
the same custom-property definitions (directly or via a shared stylesheet)
rather than maintaining a divergent set of values.

Rationale: `web` and `checkout` are separate deployable microfrontends but
form one continuous user journey; inconsistency between them erodes trust at
the exact moment a user is converting. A single token source prevents the two
apps' visual language from drifting apart the same way Principle I prevents
their logic from diverging.

### IV. Performance Requirements
`apps/web`, as the public SEO landing surface, MUST meet Core Web Vitals
thresholds on production builds: LCP < 2.5s, CLS < 0.1, INP < 200ms. SEO
metadata and semantic HTML are part of meeting this bar, not a separate
concern. `apps/bff` MUST stay free of heavy ORMs and unnecessary abstraction
layers by design, using only a lightweight query-builder or repository
pattern, to keep response latency low; any dependency added to the BFF that
increases response time or cold-start MUST be justified against this
constraint. Data fetching in Next.js Server Components MUST prefer SSR/ISR
appropriate to the content's volatility over client-side fetching, to protect
both performance and SEO.

Rationale: this is a MarTech acquisition platform — page speed and BFF
latency are directly tied to conversion rate and search ranking, not a
nice-to-have layered on afterward.

## Governance

This constitution supersedes ad hoc practice. Where existing code or
configuration conflicts with it, the constitution wins and the conflicting
code is scheduled for correction, not the reverse. Amendments require a
documented rationale and a version bump recorded in this file's Sync Impact
Report, using the following policy: MAJOR for backward-incompatible removal
or redefinition of a principle, MINOR for adding a principle or materially
expanding guidance, PATCH for wording clarifications with no rule change.
Every PR MUST be checked against these four principles before merge; any
deviation or added complexity MUST be explicitly justified in the PR
description rather than silently introduced.

**Version**: 1.2.0 | **Ratified**: 2026-08-15 | **Last Amended**: 2026-08-15
