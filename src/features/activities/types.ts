export type Activity = {
  id: string;
  boardId: string;
  // null once the card it was about is gone
  cardId: string | null;
  actorId: string | null;
  // e.g. "card.moved"; the database trigger decides the vocabulary
  type: string;
  payload: Record<string, unknown>;
  createdAt: string;
};
