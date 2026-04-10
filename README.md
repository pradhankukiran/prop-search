# prop-search

`prop-search` is a frontend-only real estate platform demo built to mirror the kind of Angular role that expects ownership over architecture, performance, and modern Angular patterns.

## Stack

- Angular `21`
- Standalone components and lazy route loading
- Signals-based UI state
- Zoneless app setup
- Built-in control flow: `@if`, `@for`, `@defer`
- Tailwind CSS v4
- Vitest
- MSW-backed mock API
- Faker-generated property data
- Angular CDK virtual scroll

## Routes

- `/search`: virtualized search results, signal-driven filters, interactive market map
- `/listing/:id`: listing detail, deferred gallery, save flow
- `/dashboard`: metrics, trend chart, pipeline overview
- `/manage/listings`: listing operations board
- `/manage/listings/new`: typed listing editor
- `/manage/listings/:id/edit`: edit flow against the same mock contract
- `/saved`: saved-property shortlist backed by a signal store

## Why this project is useful in a pitch

- It uses the Angular 21 feature set the client explicitly asked for.
- It behaves like a real frontend app because the UI talks to HTTP endpoints, not local arrays wired directly into components.
- It shows architectural choices a senior frontend engineer is expected to make: route boundaries, mock contracts, local-vs-shared state, and performance tradeoffs.

## Local development

Install dependencies and start the app:

```bash
pnpm install
pnpm start
```

Build the production bundle:

```bash
pnpm build
```

Run the Vitest suite:

```bash
pnpm exec ng test --watch=false
```

## Architecture notes

- `src/mocks/handlers.ts` defines the mock HTTP surface.
- `src/app/core/data/mock-data.ts` owns deterministic fake inventory and dashboard data.
- `src/app/core/services/property-api.service.ts` keeps route components talking to HTTP, not in-memory helpers.
- `src/app/core/services/saved-property-store.ts` is the small shared signal store for saved inventory.
- Route components stay feature-focused and lazy-loaded under `src/app/features/*`.

## Current tradeoffs

- The mock layer ships in the app because this is a standalone demo and not a backend-integrated product.
- The “map” is a custom interactive market canvas instead of a third-party map SDK to keep setup friction low and the focus on Angular architecture.
