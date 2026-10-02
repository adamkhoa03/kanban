import type { BoardDetail } from '@/features/boards';

import type { Card, MoveCardInput } from './types';

// Pure transformations of BoardDetail. Optimistic updates and realtime events
// both go through these, so the two can never disagree.

export function moveCard(
  board: BoardDetail,
  input: MoveCardInput,
): BoardDetail {
  return {
    ...board,
    cards: board.cards.map((card) =>
      card.id === input.cardId
        ? { ...card, listId: input.listId, position: input.position }
        : card,
    ),
  };
}

// Idempotent: the echo of our own mutation coming back over realtime changes nothing
export function upsertCard(board: BoardDetail, card: Card): BoardDetail {
  const exists = board.cards.some((existing) => existing.id === card.id);
  return {
    ...board,
    cards: exists
      ? board.cards.map((existing) =>
          existing.id === card.id ? card : existing,
        )
      : [...board.cards, card],
  };
}

export function removeCard(board: BoardDetail, cardId: string): BoardDetail {
  return { ...board, cards: board.cards.filter((card) => card.id !== cardId) };
}
