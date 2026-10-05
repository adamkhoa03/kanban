import { useVirtualizer } from '@tanstack/react-virtual';
import type { RefObject } from 'react';

import type { CardMeta } from '@/features/boards';
import type { Card } from '@/features/cards';

import { SortableCard } from './SortableCard';
import type { BoardActions } from './types';

// Cards in a column sit 8px apart (DESIGN section 2)
const GAP = 8;

// A title-only card; the real height is measured once a card is on screen
const ESTIMATED_HEIGHT = 40;

type VirtualCardListProps = {
  cards: Card[];
  cardMeta: (card: Card) => CardMeta;
  actions: BoardActions;
  // The column body, which is what scrolls
  scrollRef: RefObject<HTMLDivElement | null>;
};

// Only the cards in view, and a few either side, are in the DOM, so a column
// of a thousand cards costs what a column of twenty does. Each card measures
// itself, so long titles and faces with meta take the room they need.
export function VirtualCardList({
  cards,
  cardMeta,
  actions,
  scrollRef,
}: VirtualCardListProps) {
  const virtualizer = useVirtualizer({
    count: cards.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ESTIMATED_HEIGHT,
    getItemKey: (index) => cards[index].id,
    overscan: 6,
    gap: GAP,
  });

  return (
    // shrink-0: the body is a flex column, and with only absolute children
    // this box has no content height of its own to hold it open
    <div
      className="relative w-full shrink-0"
      style={{ height: virtualizer.getTotalSize() }}
    >
      {virtualizer.getVirtualItems().map((item) => {
        const card = cards[item.index];
        return (
          <div
            key={item.key}
            ref={virtualizer.measureElement}
            data-index={item.index}
            className="absolute top-0 left-0 w-full"
            style={{ transform: `translateY(${item.start}px)` }}
          >
            <SortableCard card={card} meta={cardMeta(card)} actions={actions} />
          </div>
        );
      })}
    </div>
  );
}
