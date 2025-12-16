# SmallBiz Ledger

Implementation of the **SPEC v1** cashbook for Ghanaian small businesses. The project ships as a Vite + React 18 SPA with Tailwind CSS, Context API, LocalStorage persistence, and a reducer-driven domain model.

## Tech stack

- React 18 + Vite
- Tailwind CSS 3
- Context API + `useReducer`
- LocalStorage persistence with versioned schema (`mbcash_v1`)
- Yarn 1 (Corepack) for dependency management

## Getting started

```bash
corepack yarn install
corepack yarn dev        # run locally
corepack yarn build      # production build
corepack yarn preview    # serve the build
```

## Current status

- ✅ Milestone 1 – scaffold, routing, global layout, persistence shell, Quick Add placeholder
- Milestone 2+ – accounts, categories, transactions, parties, work items, inventory, reports, backup/import, attachments, polish, optional PWA (in progress)

Progress is tracked in `docs/TODO.md`, and implementation assumptions live in `DECISIONS.md`.
