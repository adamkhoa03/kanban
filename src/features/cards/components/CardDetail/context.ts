import { createContext, useContext } from 'react';

import type { BoardDetail, CardMeta } from '@/features/boards';
import type {
  Checklist,
  ChecklistItem,
  RenameChecklistInput,
  UpdateChecklistItemInput,
} from '@/features/checklists';
import type { List } from '@/features/lists';

import type { Card } from '../../types';

// What every part of the dialog does; the page binds these to mutations
export type CardDetailActions = {
  renameCard: (input: { cardId: string; title: string }) => void;
  archiveCard: (cardId: string) => void;
  deleteCard: (cardId: string) => void;
  createChecklist: (checklist: Checklist) => void;
  renameChecklist: (input: RenameChecklistInput) => void;
  deleteChecklist: (checklistId: string) => void;
  addChecklistItem: (item: ChecklistItem) => void;
  updateChecklistItem: (input: UpdateChecklistItemInput) => void;
  deleteChecklistItem: (itemId: string) => void;
};

export type CardDetailValue = {
  board: BoardDetail;
  card: Card;
  // The list the card sits in; undefined only while that list is being deleted
  list: List | undefined;
  meta: CardMeta;
  actions: CardDetailActions;
  onClose: () => void;
};

export const CardDetailContext = createContext<CardDetailValue | null>(null);

export function useCardDetail() {
  const value = useContext(CardDetailContext);
  if (!value) {
    throw new Error('CardDetail.* must be rendered inside CardDetail.Root');
  }
  return value;
}
