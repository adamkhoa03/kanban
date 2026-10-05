import type { BoardDetail } from '@/features/boards';

// Both arrays on the board are kept in position order, so these stay sorted

export function checklistsOfCard(board: BoardDetail, cardId: string) {
  return board.checklists.filter((checklist) => checklist.cardId === cardId);
}

export function itemsOfChecklist(board: BoardDetail, checklistId: string) {
  return board.checklistItems.filter(
    (item) => item.checklistId === checklistId,
  );
}
