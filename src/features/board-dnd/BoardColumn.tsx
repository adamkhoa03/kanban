import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useMemo } from 'react';

import type { Card } from '@/features/cards';
import type { List } from '@/features/lists';
import {
  ListColumn,
  ListColumnBody,
} from '@/features/lists/components/ListColumn';

import { SortableCard } from './SortableCard';
import type { ListDropData } from './types';

type BoardColumnProps = {
  list: List;
  cards: Card[];
};

// A column on the live board: the whole column accepts drops, so a card let go
// anywhere inside it (header, gap below the last card) still lands in the list
export function BoardColumn({ list, cards }: BoardColumnProps) {
  const { setNodeRef } = useDroppable({
    id: list.id,
    data: { type: 'list', list } satisfies ListDropData,
  });
  // A card previewed here still carries its stored list; drop targets go by the
  // column it is shown in
  const shown = useMemo(
    () =>
      cards.map((card) =>
        card.listId === list.id ? card : { ...card, listId: list.id },
      ),
    [cards, list.id],
  );
  const ids = useMemo(() => shown.map((card) => card.id), [shown]);

  return (
    <ListColumn ref={setNodeRef} list={list} count={cards.length}>
      <ListColumnBody>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          {shown.map((card) => (
            <SortableCard key={card.id} card={card} />
          ))}
        </SortableContext>
      </ListColumnBody>
    </ListColumn>
  );
}
