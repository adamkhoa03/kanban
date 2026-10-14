import { byPosition } from '@/features/board-dnd/position';

import type { Card } from './types';

// Cards of a board grouped per list, in display order; archived cards stay off the board
export function cardsByList(cards: Card[]): Map<string, Card[]> {
  const groups = new Map<string, Card[]>();
  for (const card of cards) {
    if (card.archivedAt) continue;
    const group = groups.get(card.listId);
    if (group) group.push(card);
    else groups.set(card.listId, [card]);
  }
  for (const group of groups.values()) group.sort(byPosition);
  return groups;
}

// Most recently archived first
export function archivedCards(cards: Card[]): Card[] {
  return cards
    .filter((card) => card.archivedAt)
    .sort((a, b) => (b.archivedAt ?? '').localeCompare(a.archivedAt ?? ''));
}
