import type { Card } from '@/features/cards';
import type { List } from '@/features/lists';

export type Board = {
  id: string;
  workspaceId: string;
  name: string;
  bg: string | null;
};

// Flat on purpose: updating one card never has to dig through its list
export type BoardDetail = Board & {
  lists: List[]; // sorted by position
  cards: Card[]; // every card of the board, each with listId + position
};
