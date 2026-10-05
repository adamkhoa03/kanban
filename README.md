# Kanban

Realtime kanban board built with React 19, TanStack Query and Supabase.

## Performance

Columns virtualise their cards with TanStack Virtual: only the cards in view,
plus six either side, are mounted. dnd-kit still gets the full `SortableContext`
of ids, so dragging within and across a long column works as before, with the
mouse and with the keyboard.

Measured with React's `<Profiler>` around the board page, on the seeded
"Backlog of a thousand" board (one column of 990 cards), dev build, Chromium,
one run each on a slow laptop. Open it with `VITE_API_MOCK=true pnpm dev` at
`/b/00000000-0000-4000-8000-000000000202`.

|                                          | Plain list | Virtualised |
| ---------------------------------------- | ---------- | ----------- |
| Cards mounted                            | 1000       | 18 to 28    |
| DOM nodes under `<main>`                 | 10,305     | 411         |
| Mount, `actualDuration`                  | 1,696 ms   | 41 ms       |
| Measure passes right after mount         | 1,521 ms   | 585 ms      |
| Re-render when the filter bar is toggled | 1,180 ms   | 160 ms      |

The numbers show the shape of the change rather than an absolute: a single run
of a dev build on a loaded machine.
