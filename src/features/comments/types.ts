export type Comment = {
  id: string;
  cardId: string;
  // null once the author's account is gone
  authorId: string | null;
  body: string;
  createdAt: string;
};
