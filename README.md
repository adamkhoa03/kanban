# Kanban

[![CI](https://github.com/adamkhoa03/kanban/actions/workflows/ci.yml/badge.svg)](https://github.com/adamkhoa03/kanban/actions/workflows/ci.yml)

A realtime kanban board built with React 19, TypeScript and Supabase. Boards sync
between clients as people work, long columns stay fast through virtualisation, and
cards reorder with a single row write instead of renumbering the column.

![A board with three lists and cards in progress](docs/board.png)

**[Live demo](https://kanban-nine-nu.vercel.app)** · sign in with one of the demo
accounts below.

## Demo accounts

| Role         | Email             | Password |
| ------------ | ----------------- | -------- |
| Board owner  | `user01@demo.com` | `123456` |
| Board member | `user02@demo.com` | `123456` |

Seeded data only — feel free to move things around.

## Features

Thirteen feature modules under `src/features`:

- **Boards and lists** — create, rename and archive; each account gets its own workspace.
- **Cards** — rich text description (Tiptap), labels, checklists, comments and an
  activity log.
- **Drag and drop** — dnd-kit, with keyboard support and screen-reader announcements.
  Card order uses fractional indexing, so moving a card writes one row rather than
  renumbering the whole column.
- **Realtime** — Supabase Realtime broadcasts board changes to every member, shows who
  else has the board open, and slides cards other people move.
- **Members and invites** — share a board through an invite link, remove members, leave
  a board.
- **Command palette** — keyboard-first navigation with cmdk.
- **Auth and row level security** — Supabase Auth, with RLS policies on every table so
  access rules live in the database rather than the client.

![Dragging a card from To do into Doing](docs/drag.gif)

## Tech stack

|                  |                                                           |
| ---------------- | --------------------------------------------------------- |
| **Core**         | React 19, TypeScript, Vite, React Router                  |
| **Server state** | TanStack Query, Supabase JS                               |
| **Client state** | Zustand                                                   |
| **UI**           | Tailwind CSS v4, Radix UI, Lucide, cmdk, Tiptap           |
| **Interaction**  | dnd-kit, TanStack Virtual, fractional-indexing            |
| **Forms**        | React Hook Form, Zod                                      |
| **Backend**      | Supabase — Postgres, Auth, Realtime, Row Level Security   |
| **Tooling**      | ESLint, Prettier, Husky, lint-staged, MSW, GitHub Actions |

## Running locally

Node version is pinned in `.nvmrc`; the project uses pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Fill `.env.local` from the Supabase dashboard (Project Settings → API Keys):

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

### Without a Supabase project

Set `VITE_API_MOCK=true` and every Supabase call is answered in-process from
`src/mocks` — any URL and key will do. Changes persist in `localStorage` under
`kanban:mock-db`; clear that key to reseed.

```bash
VITE_API_MOCK=true pnpm dev
```

### Scripts

|                  |                                                   |
| ---------------- | ------------------------------------------------- |
| `pnpm dev`       | Vite dev server                                   |
| `pnpm build`     | Type-check and build for production               |
| `pnpm preview`   | Serve the production build                        |
| `pnpm lint`      | ESLint                                            |
| `pnpm typecheck` | `tsc -b`                                          |
| `pnpm format`    | Prettier                                          |
| `pnpm db:types`  | Regenerate Supabase types from the linked project |

## Performance

### Long columns

Columns virtualise their cards with TanStack Virtual: only the cards in view, plus six
either side, are mounted. dnd-kit still gets the full `SortableContext` of ids, so
dragging within and across a long column works as before, with the mouse and with the
keyboard.

Measured with React's `<Profiler>` around the board page, on the seeded "Backlog of a
thousand" board (one column of 990 cards), dev build, Chromium, one run each on a slow
laptop. Open it with `VITE_API_MOCK=true pnpm dev` at
`/b/00000000-0000-4000-8000-000000000202`.

|                                          | Plain list | Virtualised |
| ---------------------------------------- | ---------- | ----------- |
| Cards mounted                            | 1000       | 18 to 28    |
| DOM nodes under `<main>`                 | 10,305     | 411         |
| Mount, `actualDuration`                  | 1,696 ms   | 41 ms       |
| Measure passes right after mount         | 1,521 ms   | 585 ms      |
| Re-render when the filter bar is toggled | 1,180 ms   | 160 ms      |

The numbers show the shape of the change rather than an absolute: a single run of a dev
build on a loaded machine.

### Boot payload

Three files reached into feature barrels (`@/features/auth`, `@/features/boards`).
A barrel re-exports its whole feature, so the router pulled the signed-in app into
the chunk that the login route loads. Importing the loaders and components directly,
and lazy-loading the auth layout, left that code on the routes that use it.

Measured from `pnpm build` as the entry chunk plus the chunks it statically imports:

|                              | Before | After  |
| ---------------------------- | ------ | ------ |
| Entry chunk + static imports | 904 kB | 676 kB |
| Gzipped                      | 273 kB | 202 kB |

The login screen pulls its own form chunk on top of that, so a cold visit to `/login`
is nearer 800 kB. The gain is in what the router stopped making mandatory, not in the
login screen alone.

## Project structure

Feature-first: each feature owns its API calls, hooks, components, types and reducers.

```text
src/
  app/          Routing, loaders and providers
  components/   Shared UI components
  features/     Boards, cards, drag and drop, realtime, auth and the rest
  hooks/        Reusable hooks for mutations and inline editing
  lib/          Supabase client, query client, error handling, theme, utilities
  mocks/        In-process API mocks and demo data
  stores/       Shared UI state
  types/        Generated Supabase database types
supabase/
  migrations/   Schema, constraints, RLS policies, functions and triggers
  seed.sql      Local sample data
```
