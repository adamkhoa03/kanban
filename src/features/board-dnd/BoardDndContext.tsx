import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  useSensor,
  useSensors,
  type DropAnimation,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { ReactNode } from 'react';

import { CardItem } from '@/features/cards/components/CardItem';
import type { Card } from '@/features/cards';

import { boardCollision } from './collision';
import type { DragHandlers } from './useDragHandlers';

// Card motion from DESIGN section 4
const dropAnimation: DropAnimation = {
  duration: 200,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
};

type BoardDndContextProps = {
  activeCard: Card | null;
  handlers: DragHandlers;
  children: ReactNode;
};

export function BoardDndContext({
  activeCard,
  handlers,
  children,
}: BoardDndContextProps) {
  const sensors = useSensors(
    // A few pixels of travel first, so a plain click still opens the card
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={boardCollision}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      {...handlers}
    >
      {children}
      <DragOverlay dropAnimation={dropAnimation}>
        {activeCard ? <CardItem card={activeCard} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
