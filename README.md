<p align="center">
  <img src="./public/prop-search-icon.svg" alt="prop-search logo" width="96" height="96" />
</p>

<h1 align="center">prop-search</h1>

<p align="center">
  Angular 21 real-estate frontend demo focused on property search, listing management, and portfolio dashboards.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-portfolio_demo-000000" alt="status: portfolio demo" />
  <img src="https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white" alt="Angular 21" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vitest-v4-6E9F18?logo=vitest&logoColor=white" alt="Vitest v4" />
  <img src="https://img.shields.io/badge/MSW-v2-FF6A33" alt="MSW v2" />
  <img src="https://img.shields.io/badge/Angular_CDK-virtual_scroll-black" alt="Angular CDK" />
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#routes">Routes</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#project-structure">Project Structure</a>
</p>

## Overview

`prop-search` is a frontend-first real-estate product demo built to mirror a modern senior Angular role:

- Angular `21`
- standalone route components
- signals-based state
- zoneless app setup
- built-in control flow with `@if`, `@for`, and `@defer`
- Tailwind CSS v4
- Vitest
- MSW-backed mock API contract

The app is intentionally shaped like a real product frontend instead of a toy CRUD demo. Search, listing detail, dashboard, and management workflows all talk to HTTP endpoints, even though the backend is mocked.

## Features

- Search experience with filters, sorting, per-type counts, and shareable page-aware query behavior
- Paginated result API contract with metadata for counts, ranges, and page state
- Interactive market map for marker-driven listing selection
- Listing detail pages with deferred media sections
- Saved properties backed by a shared signal store
- Manage listings workspace with create and edit flows
- Typed listing editor with validation and mock persistence
- Dashboard route with metrics, trend visualizations, and inventory snapshots
- Large seeded inventory set for more realistic result density
- Monochrome UI theme with a custom repo logo/favicon

## Tech Stack

- Angular 21
- TypeScript 5.9
- Tailwind CSS v4
- Angular CDK
- RxJS
- MSW
- Faker
- Vitest

## Routes

| Route | Purpose |
| --- | --- |
| `/search` | Search, filters, pagination, result list, and market map |
| `/listing/:id` | Listing detail view with deferred media |
| `/dashboard` | Portfolio and demand overview |
| `/manage/listings` | Listing operations board |
| `/manage/listings/new` | Create listing flow |
| `/manage/listings/:id/edit` | Edit existing listing |
| `/saved` | Saved property shortlist |

## Why This Repo Is Useful

- It uses the Angular feature set a modern Angular frontend team would actually care about.
- It demonstrates route boundaries, shared state, mock API contracts, and frontend ownership.
- It is polished enough for client outreach, portfolio use, and interview walkthroughs.
- It stays honest about scope: this is a serious frontend demo, not a full production backend.

## Getting Started

### Prerequisites

- Node.js `24+`
- `pnpm`

### Install

```bash
pnpm install
```

### Run the app

```bash
pnpm start
```

Open `http://localhost:4200/`.

### Build

```bash
pnpm build
```

### Test

```bash
pnpm exec ng test --watch=false
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm start` | Run the Angular dev server |
| `pnpm build` | Create a production build |
| `pnpm watch` | Build in watch mode |
| `pnpm exec ng test --watch=false` | Run the Vitest suite once |

## Project Structure

```text
src/
  app/
    core/
      data/
      services/
    features/
      dashboard/
      listing/
      manage/
      saved/
      search/
    shared/
      ui/
  mocks/
  styles.css
public/
  mockServiceWorker.js
  prop-search-icon.svg
```

## Architecture Notes

- [`src/mocks/handlers.ts`](./src/mocks/handlers.ts) defines the mock HTTP surface.
- [`src/app/core/data/mock-data.ts`](./src/app/core/data/mock-data.ts) owns deterministic seeded inventory and dashboard data.
- [`src/app/core/services/property-api.service.ts`](./src/app/core/services/property-api.service.ts) keeps route components HTTP-driven instead of coupled to in-memory helpers.
- [`src/app/core/services/saved-property-store.ts`](./src/app/core/services/saved-property-store.ts) is the small shared signal store for saved items.
- Feature routes stay isolated under [`src/app/features`](./src/app/features).

## Current Status

This repository is a polished frontend demo / MVP.

What it already has:

- realistic route structure
- large seeded inventory
- mock API endpoints
- list/detail/manage/dashboard flows
- tests and production builds

What it does not yet have:

- real backend and database
- authentication and roles
- production observability
- e2e browser automation

## Roadmap

- Saved searches
- Property comparison
- Tour scheduling
- Better map interactions
- Role-based UI
- Production API integration
