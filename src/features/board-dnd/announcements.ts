import type { Announcements, ScreenReaderInstructions } from '@dnd-kit/core';

import type { Card } from '@/features/cards';
import type { List } from '@/features/lists';

import type { Groups } from './placement';
import { dragDataOf } from './types';

// What the live region reads out while dragging with the keyboard (DESIGN
// section 8): "Picked up Write spec, in To do, position 2 of 4."

export const screenReaderInstructions: ScreenReaderInstructions = {
  draggable:
    'Press space to pick up. Move with the arrow keys, then press space to drop or escape to cancel.',
};

type Item = { type: 'card'; card: Card } | { type: 'list'; list: List };

export type Snapshot = {
  lists: List[];
  // The previewed board: a card dragged over another list is already in it
  groups: Groups;
  // Captured when the drag began, so its listId is the stored one
  active: Item | null;
};

type Entry = { data: { current?: unknown } };

// Before the first render of a drag `active` is still empty, so the start
// message reads the item from the event instead
function itemOf(snapshot: Snapshot, entry: Entry): Item | null {
  if (snapshot.active) return snapshot.active;
  const data = dragDataOf(entry);
  if (!data) return null;
  return data.type === 'card'
    ? { type: 'card', card: data.card }
    : { type: 'list', list: data.list };
}

function nameOf(item: Item, capital = false) {
  if (item.type === 'card') return item.card.title;
  return `${capital ? 'List' : 'list'} ${item.list.title}`;
}

function listTitle(lists: List[], listId: string) {
  return lists.find((list) => list.id === listId)?.title ?? 'a list';
}

// "in To do, position 2 of 4" for a card, "at position 2 of 3" for a list.
// Without `over` it describes where the item currently sits.
function placeOf(snapshot: Snapshot, item: Item, over?: Entry | null) {
  const target = over ? dragDataOf(over) : undefined;

  if (item.type === 'list') {
    const ids = snapshot.lists.map((list) => list.id);
    const index = ids.indexOf(
      target?.type === 'list' ? target.list.id : item.list.id,
    );
    return `at position ${index + 1} of ${ids.length}`;
  }

  const card = item.card;
  const listId = target
    ? target.type === 'card'
      ? target.card.listId
      : target.list.id
    : card.listId;
  const cards = snapshot.groups.get(listId) ?? [];
  let index = cards.findIndex((candidate) => candidate.id === card.id);
  // Inside its own list the card takes the slot of the card it is over
  if (
    target?.type === 'card' &&
    target.card.listId === card.listId &&
    target.card.id !== card.id
  ) {
    index = cards.findIndex((candidate) => candidate.id === target.card.id);
  }
  // Not in the list yet: it would go last
  const count = index === -1 ? cards.length + 1 : cards.length;
  const position = index === -1 ? count : index + 1;
  return `in ${listTitle(snapshot.lists, listId)}, position ${position} of ${count}`;
}

export function boardAnnouncements(snapshot: Snapshot): Announcements {
  return {
    onDragStart({ active }) {
      const item = itemOf(snapshot, active);
      if (!item) return;
      return `Picked up ${nameOf(item)}, ${placeOf(snapshot, item)}.`;
    },
    onDragOver({ active, over }) {
      const item = itemOf(snapshot, active);
      if (!item) return;
      if (!over) return `${nameOf(item, true)} is no longer over a list.`;
      return `${nameOf(item, true)} is now ${placeOf(snapshot, item, over)}.`;
    },
    onDragEnd({ active, over }) {
      const item = itemOf(snapshot, active);
      if (!item) return;
      if (!over) return `${nameOf(item, true)} was dropped outside the board.`;
      return `${nameOf(item, true)} was dropped ${placeOf(snapshot, item, over)}.`;
    },
    onDragCancel({ active }) {
      const item = itemOf(snapshot, active);
      if (!item) return;
      const back =
        item.type === 'card'
          ? `in ${listTitle(snapshot.lists, item.card.listId)}`
          : 'where it was';
      return `Dragging was cancelled. ${nameOf(item, true)} is back ${back}.`;
    },
  };
}
