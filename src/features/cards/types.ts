export type Card = {
  id: string;
  listId: string;
  boardId: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  position: string;
  archivedAt: string | null;
};

export type MoveCardInput = {
  cardId: string;
  listId: string;
  position: string;
};

export type RenameCardInput = {
  cardId: string;
  title: string;
};

// Fields the detail dialog edits one at a time; null clears
export type UpdateCardInput = {
  cardId: string;
  description?: string | null;
  dueAt?: string | null;
};

// null brings an archived card back
export type ArchiveCardInput = {
  cardId: string;
  archivedAt: string | null;
};
