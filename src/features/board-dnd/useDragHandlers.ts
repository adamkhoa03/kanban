import type {
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import { useMemo, useState } from 'react';

import type { BoardDetail } from '@/features/boards';
import {
  cardsByList,
  moveCard,
  type Card,
  type MoveCardInput,
} from '@/features/cards';
import { moveList, type List, type MoveListInput } from '@/features/lists';

import { boardAnnouncements } from './announcements';
import {
  applyPreview,
  dropPlacement,
  listPlacement,
  locateCard,
  type Preview,
} from './placement';
import { dragDataOf } from './types';

type Options = {
  board: BoardDetail;
  // Each resolves (or rejects) once the move has settled on the server
  onMove: (input: MoveCardInput) => Promise<unknown> | void;
  onMoveList: (input: MoveListInput) => Promise<unknown> | void;
};

// What travels with the pointer
export type ActiveItem =
  { type: 'card'; card: Card } | { type: 'list'; list: List; cards: Card[] };

// Errors are the caller's to show; here a move only ends its landing state
function hold(move: Promise<unknown> | void, release: () => void) {
  Promise.resolve(move)
    .catch(() => undefined)
    .finally(release);
}

// Headless drag logic. Inside one list dnd-kit's sortable strategy animates the
// shuffle on its own; only a hover over another list is previewed here, by
// rendering the card in that list, so the gap opens where it will land.
// Lists sort the same way among themselves.
export function useDragHandlers({ board, onMove, onMoveList }: Options) {
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [activeList, setActiveList] = useState<List | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  // The drop just made, shown until the cache has caught up with it. Without
  // this the item would flash back to its old slot for a frame and the drop
  // animation would aim there.
  const [landing, setLanding] = useState<MoveCardInput | null>(null);
  const [listLanding, setListLanding] = useState<MoveListInput | null>(null);

  const groups = useMemo(() => {
    const settled = landing ? moveCard(board, landing) : board;
    const stored = cardsByList(settled.cards);
    return activeCard ? applyPreview(stored, activeCard, preview) : stored;
  }, [board, landing, activeCard, preview]);

  const lists = useMemo(
    () => (listLanding ? moveList(board, listLanding).lists : board.lists),
    [board, listLanding],
  );

  const active = useMemo<ActiveItem | null>(() => {
    if (activeCard) return { type: 'card', card: activeCard };
    if (activeList) {
      return {
        type: 'list',
        list: activeList,
        cards: groups.get(activeList.id) ?? [],
      };
    }
    return null;
  }, [activeCard, activeList, groups]);

  const announcements = useMemo(
    () => boardAnnouncements({ lists, groups, active }),
    [lists, groups, active],
  );

  const reset = () => {
    setActiveCard(null);
    setActiveList(null);
    setPreview(null);
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    const data = dragDataOf(active);
    if (data?.type === 'card') setActiveCard(data.card);
    else if (data?.type === 'list') setActiveList(data.list);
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
    const list = activeList;
    const data = dragDataOf(over);
    reset();
    if (!data) return;

    if (list) {
      if (data.type !== 'list') return;
      const placement = listPlacement(lists, list.id, data.list.id);
      if (!placement) return;
      setListLanding(placement);
      hold(onMoveList(placement), () => setListLanding(null));
      return;
    }
    if (!card) return;

    // Let go over its own slot: the card stays where the preview put it
    const overCard = data.type === 'card' ? data.card : null;
    const placement = dropPlacement(groups, card, {
      listId: data.type === 'list' ? data.list.id : data.card.listId,
      cardId: overCard && overCard.id !== card.id ? overCard.id : undefined,
    });
    if (!placement) return;

    const input = { cardId: card.id, ...placement };
    setLanding(input);
    hold(onMove(input), () => setLanding(null));
  };

  const onDragCancel = () => reset();

  return {
    active,
    announcements,
    groups,
    lists,
    handlers: { onDragStart, onDragOver, onDragEnd, onDragCancel },
  };
}

export type DragHandlers = ReturnType<typeof useDragHandlers>['handlers'];
