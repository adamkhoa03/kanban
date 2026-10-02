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
