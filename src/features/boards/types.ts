import type { Card } from '@/features/cards';
import type { Checklist, ChecklistItem } from '@/features/checklists';
import type { CardLabel, Label } from '@/features/labels';
import type { List } from '@/features/lists';
import type { BoardMember, CardAssignee } from '@/features/members';

export type Workspace = {
  id: string;
  name: string;
};

export type Board = {
  id: string;
  workspaceId: string;
  name: string;
  bg: string | null;
};

// Flat on purpose: every table of the board as its own array, so updating one
// row never has to dig through a parent, and realtime can upsert rows as is
export type BoardDetail = Board & {
  lists: List[]; // sorted by position
  cards: Card[]; // every card of the board, each with listId + position
  labels: Label[]; // sorted by name
  cardLabels: CardLabel[];
  members: BoardMember[];
  cardAssignees: CardAssignee[];
  checklists: Checklist[]; // sorted by position
  checklistItems: ChecklistItem[]; // sorted by position
};

export type CreateBoardInput = Board & {
  createdBy: string;
};

export type RenameBoardInput = {
  boardId: string;
  name: string;
};
