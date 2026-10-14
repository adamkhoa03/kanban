import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMemo, useRef } from 'react';

import { Badge } from '@/components/ui/badge';
import type { CardMeta } from '@/features/boards';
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
import { useUiStore } from '@/stores/ui.store';

import { animateLayoutChanges } from './animation';
import { ListDragHandle } from './ListDragHandle';
import type { BoardActions, ListDropData } from './types';
import { VirtualCardList } from './VirtualCardList';

const transition = { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' };

type BoardColumnProps = {
  list: List;
  cards: Card[];
  cardMeta: (card: Card) => CardMeta;
  actions: BoardActions;
};

// A column on the live board. The whole column accepts card drops, so a card
// let go anywhere inside it (header, gap below the last card) still lands in
// the list; the header is also where the column itself is picked up.
export function BoardColumn({
  list,
  cards,
  cardMeta,
  actions,
}: BoardColumnProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition: activeTransition,
    isDragging,
  } = useSortable({
    id: list.id,
    data: { type: 'list', list } satisfies ListDropData,
    transition,
    animateLayoutChanges,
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
  const bodyRef = useRef<HTMLDivElement>(null);
  // One "Add card" form open at a time across the board, so the "n"
  // shortcut and the palette can open this column's
  const adding = useUiStore((state) => state.addCardListId === list.id);
  const setAddCardListId = useUiStore((state) => state.setAddCardListId);

  return (
    <ListColumn
      ref={setNodeRef}
      list={list}
      placeholder={isDragging}
      style={{
        transform: CSS.Translate.toString(transform),
        transition: activeTransition,
      }}
    >
      <ListColumnHeader
        className="cursor-move pointer-coarse:select-none"
        {...listeners}
      >
        <ListDragHandle
          ref={setActivatorNodeRef}
          title={list.title}
          {...attributes}
        />
        <ListTitle title={list.title} edit={titleEdit} />
        <Badge>{cards.length}</Badge>
        <ListMenu
          list={list}
          cardCount={cards.length}
          onRename={titleEdit.start}
          onDelete={() => actions.deleteList(list.id)}
        />
      </ListColumnHeader>
      <ListColumnBody ref={bodyRef}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <VirtualCardList
            cards={shown}
            cardMeta={cardMeta}
            actions={actions}
            scrollRef={bodyRef}
          />
        </SortableContext>
      </ListColumnBody>
      <AddCardForm
        open={adding}
        onOpenChange={(open) => setAddCardListId(open ? list.id : null)}
        onCreate={(title) => actions.createCard(newCard(list, cards, title))}
      />
    </ListColumn>
  );
}
