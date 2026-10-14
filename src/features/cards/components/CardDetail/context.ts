import { createContext, useContext } from 'react';

import type { BoardDetail, CardMeta } from '@/features/boards';
import type {
  Checklist,
  ChecklistItem,
  RenameChecklistInput,
  UpdateChecklistItemInput,
} from '@/features/checklists';
import type { Comment } from '@/features/comments';
import type { CardLabel, Label } from '@/features/labels';
import type { List } from '@/features/lists';
import type { CardAssignee } from '@/features/members';

import type { Card, MoveCardInput, UpdateCardInput } from '../../types';

// What every part of the dialog does; the page binds these to mutations
export type CardDetailActions = {
  renameCard: (input: { cardId: string; title: string }) => void;
  moveCard: (input: MoveCardInput) => void;
  archiveCard: (cardId: string) => void;
  restoreCard: (cardId: string) => void;
  deleteCard: (cardId: string) => void;
  createChecklist: (checklist: Checklist) => void;
  renameChecklist: (input: RenameChecklistInput) => void;
  deleteChecklist: (checklistId: string) => void;
  addChecklistItem: (item: ChecklistItem) => void;
  updateChecklistItem: (input: UpdateChecklistItemInput) => void;
  deleteChecklistItem: (itemId: string) => void;
  // A new label goes straight onto the card it was made from
  createLabel: (label: Label, attachTo: string) => void;
  attachLabel: (link: CardLabel) => void;
  detachLabel: (link: CardLabel) => void;
  assignCard: (link: CardAssignee) => void;
  unassignCard: (link: CardAssignee) => void;
  updateCard: (input: UpdateCardInput) => void;
  addComment: (comment: Comment) => void;
  deleteComment: (input: { commentId: string; cardId: string }) => void;
};

export type CardDetailValue = {
  board: BoardDetail;
  card: Card;
  // The list the card sits in; undefined only while that list is being deleted
  list: List | undefined;
  meta: CardMeta;
  actions: CardDetailActions;
  // Who is looking: comments by them can be deleted
  currentUserId: string;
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
