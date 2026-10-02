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

// null brings an archived card back
export type ArchiveCardInput = {
  cardId: string;
  archivedAt: string | null;
};
