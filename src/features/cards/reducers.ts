import { positionBetween } from '@/features/board-dnd/position';
import { pruneCards, type BoardDetail } from '@/features/boards';
import type { List } from '@/features/lists';

import type {
  ArchiveCardInput,
  Card,
  MoveCardInput,
  RenameCardInput,
  UpdateCardInput,
} from './types';

// Pure transformations of BoardDetail. Optimistic updates and realtime events
// both go through these, so the two can never disagree.

// A card for the end of `cards`, the list's cards in display order. The id is
// assigned here so the optimistic row and the stored row are the same row.
export function newCard(list: List, cards: Card[], title: string): Card {
  const last = cards.at(-1);
  return {
    id: crypto.randomUUID(),
    listId: list.id,
    boardId: list.boardId,
    title,
    description: null,
    dueAt: null,
    position: positionBetween(last?.position ?? null, null),
    archivedAt: null,
  };
}

function patchCard(
  board: BoardDetail,
  cardId: string,
  patch: Partial<Card>,
): BoardDetail {
  return {
    ...board,
    cards: board.cards.map((card) =>
      card.id === cardId ? { ...card, ...patch } : card,
    ),
  };
}

export function moveCard(
  board: BoardDetail,
  input: MoveCardInput,
): BoardDetail {
  return patchCard(board, input.cardId, {
    listId: input.listId,
    position: input.position,
  });
}

export function renameCard(
  board: BoardDetail,
  { cardId, title }: RenameCardInput,
): BoardDetail {
  return patchCard(board, cardId, { title });
}

export function updateCard(
  board: BoardDetail,
  { cardId, ...patch }: UpdateCardInput,
): BoardDetail {
  return patchCard(board, cardId, patch);
}

export function archiveCard(
  board: BoardDetail,
  { cardId, archivedAt }: ArchiveCardInput,
): BoardDetail {
  return patchCard(board, cardId, { archivedAt });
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
  return pruneCards(board, new Set([cardId]));
}

// New keys for some cards, as rebalance hands them out
export function repositionCards(
  board: BoardDetail,
  cards: Card[],
): BoardDetail {
  const positions = new Map(cards.map((card) => [card.id, card.position]));
  return {
    ...board,
    cards: board.cards.map((card) => {
      const position = positions.get(card.id);
      return position === undefined ? card : { ...card, position };
    }),
  };
}
