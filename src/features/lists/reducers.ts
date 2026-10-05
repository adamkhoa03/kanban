import { byPosition, positionBetween } from '@/features/board-dnd/position';
import { pruneCards, type BoardDetail } from '@/features/boards';

import type { List, MoveListInput, RenameListInput } from './types';

// Pure transformations of BoardDetail for lists. `lists` stays sorted by
// position, the way the board query delivers it.

// A list for the end of the board. The id is assigned here so the optimistic
// row and the stored row are the same row.
export function newList(board: BoardDetail, title: string): List {
  const last = board.lists.at(-1);
  return {
    id: crypto.randomUUID(),
    boardId: board.id,
    title,
    position: positionBetween(last?.position ?? null, null),
  };
}

export function upsertList(board: BoardDetail, list: List): BoardDetail {
  const exists = board.lists.some((existing) => existing.id === list.id);
  const lists = exists
    ? board.lists.map((existing) => (existing.id === list.id ? list : existing))
    : [...board.lists, list];
  return { ...board, lists: lists.sort(byPosition) };
}

function patchList(
  board: BoardDetail,
  listId: string,
  patch: Partial<Pick<List, 'title' | 'position'>>,
): BoardDetail {
  return {
    ...board,
    lists: board.lists
      .map((list) => (list.id === listId ? { ...list, ...patch } : list))
      .sort(byPosition),
  };
}

export function renameList(
  board: BoardDetail,
  { listId, title }: RenameListInput,
): BoardDetail {
  return patchList(board, listId, { title });
}

export function moveList(
  board: BoardDetail,
  { listId, position }: MoveListInput,
): BoardDetail {
  return patchList(board, listId, { position });
}

// Its cards leave with it, as the database cascade does
export function removeList(board: BoardDetail, listId: string): BoardDetail {
  const cardIds = new Set(
    board.cards.filter((card) => card.listId === listId).map((card) => card.id),
  );
  return {
    ...pruneCards(board, cardIds),
    lists: board.lists.filter((list) => list.id !== listId),
  };
}

// New keys for some lists, as rebalance hands them out
export function repositionLists(
  board: BoardDetail,
  lists: List[],
): BoardDetail {
  const positions = new Map(lists.map((list) => [list.id, list.position]));
  return {
    ...board,
    lists: board.lists
      .map((list) => {
        const position = positions.get(list.id);
        return position === undefined ? list : { ...list, position };
      })
      .sort(byPosition),
  };
}
