import { arrayMove } from '@dnd-kit/sortable';

import type { Card } from '@/features/cards';
import type { List, MoveListInput } from '@/features/lists';

import { positionBetween } from './position';

// Pure placement maths for the board. Groups are the cards of each list in
// display order, as cardsByList builds them.

export type Groups = Map<string, Card[]>;

export type Preview = { listId: string; index: number };

export type DropTarget = { listId: string; cardId?: string };

export type Placement = { listId: string; position: string };

export function locateCard(groups: Groups, cardId: string) {
  for (const [listId, cards] of groups) {
    const index = cards.findIndex((card) => card.id === cardId);
    if (index !== -1) return { listId, index };
  }
  return null;
}

// The board as it should look while `card` hovers over another list
export function applyPreview(
  groups: Groups,
  card: Card,
  preview: Preview | null,
): Groups {
  if (!preview) return groups;

  const next = new Map(groups);
  const from = locateCard(groups, card.id);
  if (from) {
    next.set(
      from.listId,
      (groups.get(from.listId) ?? []).filter((c) => c.id !== card.id),
    );
  }
  const target = [...(next.get(preview.listId) ?? [])];
  target.splice(preview.index, 0, card);
  next.set(preview.listId, target);
  return next;
}

// Where the card lands after a drop; null when it already sits in that slot.
// `groups` is the previewed board, so a card dragged across lists is already
// inside the target list here.
export function dropPlacement(
  groups: Groups,
  card: Card,
  target: DropTarget,
): Placement | null {
  const from = locateCard(groups, card.id);
  if (!from) return null;

  const items = groups.get(target.listId) ?? [];
  let ordered = items;
  if (from.listId !== target.listId) {
    ordered = [...items, card];
  } else if (target.cardId && target.cardId !== card.id) {
    const overIndex = items.findIndex((c) => c.id === target.cardId);
    ordered = arrayMove(items, from.index, overIndex);
  }

  const index = ordered.findIndex((c) => c.id === card.id);
  const before = ordered[index - 1] ?? null;
  const after = ordered[index + 1] ?? null;

  const stillFits =
    target.listId === card.listId &&
    (before === null || before.position < card.position) &&
    (after === null || card.position < after.position);
  if (stillFits) return null;

  return {
    listId: target.listId,
    position: positionBetween(
      before?.position ?? null,
      after?.position ?? null,
    ),
  };
}

// Where a list lands after being dropped on `overId`; null when it stays put
export function listPlacement(
  lists: List[],
  listId: string,
  overId: string,
): MoveListInput | null {
  const from = lists.findIndex((list) => list.id === listId);
  const to = lists.findIndex((list) => list.id === overId);
  if (from === -1 || to === -1 || from === to) return null;

  const ordered = arrayMove(lists, from, to);
  const before = ordered[to - 1] ?? null;
  const after = ordered[to + 1] ?? null;
  return {
    listId,
    position: positionBetween(
      before?.position ?? null,
      after?.position ?? null,
    ),
  };
}
