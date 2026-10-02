import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import type { Card } from '@/features/cards';
import { CardItem } from '@/features/cards/components/CardItem';

import type { CardDragData } from './types';

const transition = { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' };

export function SortableCard({ card }: { card: Card }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition: activeTransition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: 'card', card } satisfies CardDragData,
    transition,
  });

  return (
    <CardItem
      ref={setNodeRef}
      card={card}
      placeholder={isDragging}
      className="cursor-move"
      style={{
        transform: CSS.Translate.toString(transform),
        transition: activeTransition,
      }}
      {...attributes}
      {...listeners}
    />
  );
}
