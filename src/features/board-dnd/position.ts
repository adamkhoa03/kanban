import { generateKeyBetween } from 'fractional-indexing';

type Positioned = { id: string; position: string };

// Keys are plain ASCII, so `<` orders them like Postgres' collate "C" does;
// the id tie-break keeps two items that landed on the same key stable
export function byPosition(a: Positioned, b: Positioned) {
  if (a.position !== b.position) return a.position < b.position ? -1 : 1;
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}

// Key for an item dropped between `before` and `after`; either is null at the edges.
// Only the moved row is written, the neighbours keep their keys.
export function positionBetween(before: string | null, after: string | null) {
  return generateKeyBetween(before, after);
}
