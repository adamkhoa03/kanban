import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { buildBoardDetail, buildCard, buildList } from '@/test/factories';

import type { CardDragData, ListDropData } from './types';
import { useDragHandlers } from './useDragHandlers';

const todo = buildList({ id: 'todo', title: 'To do', position: 'a0' });
const doing = buildList({ id: 'doing', title: 'Doing', position: 'a1' });
const a = buildCard({ id: 'a', listId: 'todo', position: 'a0' });
const b = buildCard({ id: 'b', listId: 'todo', position: 'a1' });
const board = buildBoardDetail({ lists: [todo, doing], cards: [a, b] });

const startEvent = {
  active: {
    id: a.id,
    data: { current: { type: 'card', card: a } satisfies CardDragData },
  },
} as unknown as DragStartEvent;

const dropOnDoing = {
  over: {
    id: doing.id,
    data: { current: { type: 'list', list: doing } satisfies ListDropData },
  },
} as unknown as DragEndEvent;

const ids = (cards?: { id: string }[]) => cards?.map((card) => card.id);

describe('useDragHandlers', () => {
  it('keeps the dropped card in its new slot until the move settles', async () => {
    let settle!: () => void;
    const onMove = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          settle = resolve;
        }),
    );
    const { result } = renderHook(() => useDragHandlers({ board, onMove }));

    act(() => result.current.handlers.onDragStart(startEvent));
    act(() => result.current.handlers.onDragEnd(dropOnDoing));

    expect(onMove).toHaveBeenCalledWith({
      cardId: 'a',
      listId: 'doing',
      position: expect.any(String),
    });
    // The board prop still has the card in "todo", yet the hook shows the drop
    expect(ids(result.current.groups.get('doing'))).toEqual(['a']);
    expect(ids(result.current.groups.get('todo'))).toEqual(['b']);
    expect(result.current.activeCard).toBeNull();

    await act(async () => settle());

    // Settled: back to whatever the board says (unchanged in this test)
    expect(ids(result.current.groups.get('todo'))).toEqual(['a', 'b']);
  });

  it('also clears the landing state when the move fails', async () => {
    const onMove = vi.fn(() => Promise.reject(new Error('denied')));
    const { result } = renderHook(() => useDragHandlers({ board, onMove }));

    act(() => result.current.handlers.onDragStart(startEvent));
    await act(async () => result.current.handlers.onDragEnd(dropOnDoing));

    expect(ids(result.current.groups.get('todo'))).toEqual(['a', 'b']);
  });

  it('does nothing when the card is dropped where it was', () => {
    const onMove = vi.fn();
    const { result } = renderHook(() => useDragHandlers({ board, onMove }));

    act(() => result.current.handlers.onDragStart(startEvent));
    act(() =>
      result.current.handlers.onDragEnd({
        over: { id: a.id, data: { current: { type: 'card', card: a } } },
      } as unknown as DragEndEvent),
    );

    expect(onMove).not.toHaveBeenCalled();
    expect(ids(result.current.groups.get('todo'))).toEqual(['a', 'b']);
  });
});
