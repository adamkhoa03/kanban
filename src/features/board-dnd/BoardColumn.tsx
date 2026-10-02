import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useMemo } from 'react';

import { Badge } from '@/components/ui/badge';
import { AddCardForm, newCard, type Card } from '@/features/cards';
import {
  ListColumn,
  ListColumnBody,
  ListColumnHeader,
  ListMenu,
  ListTitle,
  type List,
} from '@/features/lists';
import { useInlineEdit } from '@/hooks/useInlineEdit';

import { SortableCard } from './SortableCard';
import type { BoardActions, ListDropData } from './types';

type BoardColumnProps = {
  list: List;
  cards: Card[];
  actions: BoardActions;
};

// A column on the live board: the whole column accepts drops, so a card let go
// anywhere inside it (header, gap below the last card) still lands in the list
export function BoardColumn({ list, cards, actions }: BoardColumnProps) {
  const { setNodeRef } = useDroppable({
    id: list.id,
    data: { type: 'list', list } satisfies ListDropData,
  });
  const titleEdit = useInlineEdit({
    value: list.title,
    onCommit: (title) => actions.renameList({ listId: list.id, title }),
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
    <ListColumn ref={setNodeRef} list={list}>
      <ListColumnHeader>
        <ListTitle title={list.title} edit={titleEdit} />
        <Badge>{cards.length}</Badge>
        <ListMenu
          list={list}
          cardCount={cards.length}
          onRename={titleEdit.start}
          onDelete={() => actions.deleteList(list.id)}
        />
      </ListColumnHeader>
      <ListColumnBody>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          {shown.map((card) => (
            <SortableCard key={card.id} card={card} actions={actions} />
          ))}
        </SortableContext>
      </ListColumnBody>
      <AddCardForm
        onCreate={(title) => actions.createCard(newCard(list, cards, title))}
      />
    </ListColumn>
  );
}
