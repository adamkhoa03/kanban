import { byPosition, positionBetween } from '@/features/board-dnd/position';
import type { BoardDetail } from '@/features/boards';

import type {
  Checklist,
  ChecklistItem,
  RenameChecklistInput,
  UpdateChecklistItemInput,
} from './types';

// Pure transformations of BoardDetail for checklists and their items. Ids of
// new rows are assigned here so the optimistic row and the stored row match.

export function newChecklist(
  cardId: string,
  existing: Checklist[],
  title: string,
): Checklist {
  const last = existing.at(-1);
  return {
    id: crypto.randomUUID(),
    cardId,
    title,
    position: positionBetween(last?.position ?? null, null),
  };
}

export function newChecklistItem(
  checklistId: string,
  existing: ChecklistItem[],
  text: string,
): ChecklistItem {
  const last = existing.at(-1);
  return {
    id: crypto.randomUUID(),
    checklistId,
    text,
    done: false,
    position: positionBetween(last?.position ?? null, null),
  };
}

export function upsertChecklist(
  board: BoardDetail,
  checklist: Checklist,
): BoardDetail {
  const exists = board.checklists.some((c) => c.id === checklist.id);
  const checklists = exists
    ? board.checklists.map((c) => (c.id === checklist.id ? checklist : c))
    : [...board.checklists, checklist];
  return { ...board, checklists: checklists.sort(byPosition) };
}

export function renameChecklist(
  board: BoardDetail,
  { checklistId, title }: RenameChecklistInput,
): BoardDetail {
  return {
    ...board,
    checklists: board.checklists.map((c) =>
      c.id === checklistId ? { ...c, title } : c,
    ),
  };
}

// Its items leave with it, as the database cascade does
export function removeChecklist(
  board: BoardDetail,
  checklistId: string,
): BoardDetail {
  return {
    ...board,
    checklists: board.checklists.filter((c) => c.id !== checklistId),
    checklistItems: board.checklistItems.filter(
      (item) => item.checklistId !== checklistId,
    ),
  };
}

export function upsertChecklistItem(
  board: BoardDetail,
  item: ChecklistItem,
): BoardDetail {
  const exists = board.checklistItems.some((i) => i.id === item.id);
  const items = exists
    ? board.checklistItems.map((i) => (i.id === item.id ? item : i))
    : [...board.checklistItems, item];
  return { ...board, checklistItems: items.sort(byPosition) };
}

export function updateChecklistItem(
  board: BoardDetail,
  { itemId, ...patch }: UpdateChecklistItemInput,
): BoardDetail {
  return {
    ...board,
    checklistItems: board.checklistItems.map((item) =>
      item.id === itemId ? { ...item, ...patch } : item,
    ),
  };
}

export function removeChecklistItem(
  board: BoardDetail,
  itemId: string,
): BoardDetail {
  return {
    ...board,
    checklistItems: board.checklistItems.filter((item) => item.id !== itemId),
  };
}
