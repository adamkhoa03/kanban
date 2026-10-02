import type {
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import { useMemo, useState } from 'react';

import type { BoardDetail } from '@/features/boards';
import { cardsByList, type Card, type MoveCardInput } from '@/features/cards';

import {
  applyPreview,
  dropPlacement,
  locateCard,
  type Preview,
} from './placement';
import { dragDataOf } from './types';

type Options = {
  board: BoardDetail;
  onMove: (input: MoveCardInput) => void;
};

// Headless drag logic. Inside one list dnd-kit's sortable strategy animates the
// shuffle on its own; only a hover over another list is previewed here, by
// rendering the card in that list, so the gap opens where it will land.
export function useDragHandlers({ board, onMove }: Options) {
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);

  const stored = useMemo(() => cardsByList(board.cards), [board.cards]);
  const groups = useMemo(
    () => (activeCard ? applyPreview(stored, activeCard, preview) : stored),
    [stored, activeCard, preview],
  );

  const reset = () => {
    setActiveCard(null);
    setPreview(null);
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    const data = dragDataOf(active);
    if (data?.type === 'card') setActiveCard(data.card);
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    const data = dragDataOf(over);
    if (!activeCard || !over || over.id === active.id || !data) return;

    const targetListId = data.type === 'card' ? data.card.listId : data.list.id;
    if (locateCard(groups, activeCard.id)?.listId === targetListId) return;

    const others = (groups.get(targetListId) ?? []).filter(
      (card) => card.id !== activeCard.id,
    );
    let index = others.length;
    if (data.type === 'card') {
      const translated = active.rect.current.translated;
      const isBelow =
        translated !== null &&
        translated.top > over.rect.top + over.rect.height / 2;
      index =
        others.findIndex((card) => card.id === over.id) + (isBelow ? 1 : 0);
    }
    setPreview({ listId: targetListId, index });
  };

  const onDragEnd = ({ over }: DragEndEvent) => {
    const card = activeCard;
    reset();
    const data = dragDataOf(over);
    if (!card || !data) return;

    // Let go over its own slot: the card stays where the preview put it
    const overCard = data.type === 'card' ? data.card : null;
    const placement = dropPlacement(groups, card, {
      listId: data.type === 'list' ? data.list.id : data.card.listId,
      cardId: overCard && overCard.id !== card.id ? overCard.id : undefined,
    });
    if (placement) onMove({ cardId: card.id, ...placement });
  };

  const onDragCancel = () => reset();

  return {
    activeCard,
    groups,
    handlers: { onDragStart, onDragOver, onDragEnd, onDragCancel },
  };
}

export type DragHandlers = ReturnType<typeof useDragHandlers>['handlers'];
