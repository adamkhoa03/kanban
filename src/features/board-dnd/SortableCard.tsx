import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEffect, useRef } from 'react';

import type { CardMeta } from '@/features/boards';
import {
  CardItem,
  CardMenu,
  CardTitleEditor,
  type Card,
} from '@/features/cards';
import { useInlineEdit } from '@/hooks/useInlineEdit';

import { animateLayoutChanges } from './animation';
import type { BoardActions, CardDragData } from './types';

const transition = { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' };

type SortableCardProps = {
  card: Card;
  meta: CardMeta;
  actions: BoardActions;
};

// A card on the live board. The wrapper is what dnd-kit moves; the card itself
// is the drag handle, so the menu beside it is neither dragged nor picked up
// by a keyboard press on it.
export function SortableCard({ card, meta, actions }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition: activeTransition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: 'card', card } satisfies CardDragData,
    transition,
    animateLayoutChanges,
  });
  const edit = useInlineEdit({
    value: card.title,
    onCommit: (title) => actions.renameCard({ cardId: card.id, title }),
  });
  const cardRef = useRef<HTMLElement | null>(null);
  const wasEditing = useRef(edit.editing);

  // Hand focus back to the card when editing ends, however it ended
  useEffect(() => {
    if (wasEditing.current && !edit.editing) cardRef.current?.focus();
    wasEditing.current = edit.editing;
  }, [edit.editing]);

  return (
    <div
      ref={setNodeRef}
      // A long press drags on touch screens, so it must not select text
      className="group relative pointer-coarse:select-none"
      style={{
        transform: CSS.Translate.toString(transform),
        transition: activeTransition,
      }}
    >
      {edit.editing ? (
        <CardTitleEditor edit={edit} />
      ) : (
        <CardItem
          ref={(node) => {
            setActivatorNodeRef(node);
            cardRef.current = node;
          }}
          card={card}
          meta={meta}
          placeholder={isDragging}
          className="cursor-move"
          {...attributes}
          {...listeners}
          onClick={() => actions.openCard(card.id)}
          // Space is the drag key, so Enter is free to open the card
          onKeyDown={(event) => {
            listeners?.onKeyDown?.(event);
            if (event.key === 'Enter' && !event.defaultPrevented) {
              event.preventDefault();
              actions.openCard(card.id);
            }
          }}
        />
      )}
      {!edit.editing && !isDragging && (
        <CardMenu
          card={card}
          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
          onRename={edit.start}
          onArchive={() => actions.archiveCard(card.id)}
          onDelete={() => actions.deleteCard(card.id)}
        />
      )}
    </div>
  );
}
