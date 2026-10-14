import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DropAnimation,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import type { CardMeta } from '@/features/boards';
import { CardItem, type Card } from '@/features/cards';
import { ListColumn, ListColumnBody, ListColumnHeader } from '@/features/lists';

import { screenReaderInstructions } from './announcements';
import { boardCollision } from './collision';
import type { ActiveItem, DragHandlers } from './useDragHandlers';

// Card motion from DESIGN section 4
const dropAnimation: DropAnimation = {
  duration: 200,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
};

// A travelling column shows its first cards only; the rest would be out of
// sight anyway, and a long column has far more than fit
const MAX_OVERLAY_CARDS = 20;

type BoardDndContextProps = {
  active: ActiveItem | null;
  announcements: Announcements;
  handlers: DragHandlers;
  // So the overlay shows the same face as the card it stands in for
  cardMeta: (card: Card) => CardMeta;
  children: ReactNode;
};

export function BoardDndContext({
  active,
  announcements,
  handlers,
  cardMeta,
  children,
}: BoardDndContextProps) {
  const sensors = useSensors(
    // A few pixels of travel first, so a plain click still opens the card
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    // Touch: press and hold to drag, so a swipe still scrolls (DESIGN 9)
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      // Space picks up and drops (DESIGN section 8); Enter stays free to open a card
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={boardCollision}
      accessibility={{ announcements, screenReaderInstructions }}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      {...handlers}
    >
      {children}
      <DragOverlay dropAnimation={dropAnimation}>
        {active?.type === 'card' && (
          <CardItem card={active.card} meta={cardMeta(active.card)} overlay />
        )}
        {active?.type === 'list' && (
          // A travelling column tilts a degree (DESIGN section 6.3)
          <ListColumn
            list={active.list}
            className="shadow-lg motion-safe:rotate-1"
          >
            <ListColumnHeader>
              <h2 className="min-w-0 flex-1 truncate text-base font-medium">
                {active.list.title}
              </h2>
              <Badge>{active.cards.length}</Badge>
            </ListColumnHeader>
            <ListColumnBody>
              {active.cards.slice(0, MAX_OVERLAY_CARDS).map((card) => (
                <CardItem key={card.id} card={card} meta={cardMeta(card)} />
              ))}
            </ListColumnBody>
          </ListColumn>
        )}
      </DragOverlay>
    </DndContext>
  );
}
