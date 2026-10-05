import type { Card } from '@/features/cards';

import type { BoardSearch, DueFilter } from './hooks/useBoardSearch';
import type { BoardDetail } from './types';

// The part of the URL that narrows the board down
export type CardFilter = Pick<BoardSearch, 'label' | 'assignee' | 'due' | 'q'>;

export const NO_FILTER: CardFilter = { label: [], assignee: [] };

const DAY = 24 * 60 * 60 * 1000;

// One per chip in the filter bar
export function countActiveFilters(filter: CardFilter) {
  return (
    filter.label.length +
    filter.assignee.length +
    (filter.due ? 1 : 0) +
    (filter.q ? 1 : 0)
  );
}

function inDueWindow(dueAt: string | null, due: DueFilter, now: Date) {
  if (!dueAt) return false;
  const at = new Date(dueAt).getTime();
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  switch (due) {
    case 'overdue':
      return at < now.getTime();
    case 'today':
      return at >= today && at < today + DAY;
    case 'week':
      return at >= today && at < today + 7 * DAY;
  }
}

// The cards linked to any of `wanted` through `links`
function cardsLinkedTo<T extends { cardId: string }>(
  links: T[],
  wanted: string[],
  key: (link: T) => string,
) {
  const wantedSet = new Set(wanted);
  const matched = new Set<string>();
  for (const link of links) {
    if (wantedSet.has(key(link))) matched.add(link.cardId);
  }
  return matched;
}

// The cards left once the filter bar has had its say: any of the chosen
// labels, any of the chosen assignees, inside the due window, and the text
// somewhere in the title. Facets combine with AND, choices inside one with OR.
export function filterCards(
  board: BoardDetail,
  filter: CardFilter,
  now = new Date(),
): Card[] {
  if (countActiveFilters(filter) === 0) return board.cards;

  const labelled = cardsLinkedTo(
    board.cardLabels,
    filter.label,
    (link) => link.labelId,
  );
  const assigned = cardsLinkedTo(
    board.cardAssignees,
    filter.assignee,
    (link) => link.userId,
  );
  const needle = filter.q?.trim().toLowerCase() ?? '';

  return board.cards.filter((card) => {
    if (filter.label.length > 0 && !labelled.has(card.id)) return false;
    if (filter.assignee.length > 0 && !assigned.has(card.id)) return false;
    if (filter.due && !inDueWindow(card.dueAt, filter.due, now)) return false;
    return needle === '' || card.title.toLowerCase().includes(needle);
  });
}

// The board as the columns should show it; the same object when nothing is filtered
export function applyCardFilter(
  board: BoardDetail,
  filter: CardFilter,
  now = new Date(),
): BoardDetail {
  const cards = filterCards(board, filter, now);
  return cards === board.cards ? board : { ...board, cards };
}
