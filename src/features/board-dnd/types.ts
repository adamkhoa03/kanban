import type { Card } from '@/features/cards';
import type { List } from '@/features/lists';

// Attached to every draggable card and droppable list through dnd-kit's `data`
export type CardDragData = { type: 'card'; card: Card };
export type ListDropData = { type: 'list'; list: List };
export type DragData = CardDragData | ListDropData;

type WithData = { data: { current?: unknown } };

export function dragDataOf(entry: WithData | null | undefined) {
  return entry?.data.current as DragData | undefined;
}
