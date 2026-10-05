import type { Card, RenameCardInput } from '@/features/cards';
import type { List, RenameListInput } from '@/features/lists';

// Attached to every draggable card and droppable list through dnd-kit's `data`
export type CardDragData = { type: 'card'; card: Card };
export type ListDropData = { type: 'list'; list: List };
export type DragData = CardDragData | ListDropData;

type WithData = { data: { current?: unknown } };

export function dragDataOf(entry: WithData | null | undefined) {
  return entry?.data.current as DragData | undefined;
}

// What the board's menus and forms do; the page binds these to mutations,
// stories to local state
export type BoardActions = {
  renameList: (input: RenameListInput) => void;
  deleteList: (listId: string) => void;
  createCard: (card: Card) => void;
  renameCard: (input: RenameCardInput) => void;
  archiveCard: (cardId: string) => void;
  deleteCard: (cardId: string) => void;
  openCard: (cardId: string) => void;
};
