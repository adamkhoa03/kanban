import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';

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

// Keys gain about a character every six drops into the same gap; past this
// length the whole list is rekeyed with evenly spaced keys
export const MAX_POSITION_LENGTH = 12;

// Fresh, evenly spaced keys for `items` (in display order) once a key has grown
// past the limit or two items share one; null while all is well
export function rebalance<T extends Positioned>(items: T[]): T[] | null {
  const tooLong = items.some(
    (item) => item.position.length > MAX_POSITION_LENGTH,
  );
  const colliding = items.some(
    (item, index) => index > 0 && item.position === items[index - 1].position,
  );
  if (!tooLong && !colliding) return null;

  const keys = generateNKeysBetween(null, null, items.length);
  return items.map((item, index) => ({ ...item, position: keys[index] }));
}
