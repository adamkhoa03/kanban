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

const pickUpCard = {
  active: {
    id: a.id,
    data: { current: { type: 'card', card: a } satisfies CardDragData },
  },
} as unknown as DragStartEvent;

const pickUpList = {
  active: {
    id: todo.id,
    data: { current: { type: 'list', list: todo } satisfies ListDropData },
  },
} as unknown as DragStartEvent;

const dropOnDoing = {
  over: {
    id: doing.id,
    data: { current: { type: 'list', list: doing } satisfies ListDropData },
  },
} as unknown as DragEndEvent;

const ids = (items?: { id: string }[]) => items?.map((item) => item.id);

function deferred() {
  let settle!: () => void;
  const promise = new Promise<void>((resolve) => {
    settle = resolve;
  });
  return { settle, fn: vi.fn(() => promise) };
}

describe('useDragHandlers', () => {
  it('keeps the dropped card in its new slot until the move settles', async () => {
    const move = deferred();
    const { result } = renderHook(() =>
      useDragHandlers({ board, onMove: move.fn, onMoveList: vi.fn() }),
    );

    act(() => result.current.handlers.onDragStart(pickUpCard));
    expect(result.current.active).toEqual({ type: 'card', card: a });
    act(() => result.current.handlers.onDragEnd(dropOnDoing));

    expect(move.fn).toHaveBeenCalledWith({
      cardId: 'a',
      listId: 'doing',
      position: expect.any(String),
    });
    // The board prop still has the card in "todo", yet the hook shows the drop
    expect(ids(result.current.groups.get('doing'))).toEqual(['a']);
    expect(ids(result.current.groups.get('todo'))).toEqual(['b']);
    expect(result.current.active).toBeNull();

    await act(async () => move.settle());

    // Settled: back to whatever the board says (unchanged in this test)
    expect(ids(result.current.groups.get('todo'))).toEqual(['a', 'b']);
  });

  it('also clears the landing state when the move fails', async () => {
    const onMove = vi.fn(() => Promise.reject(new Error('denied')));
    const { result } = renderHook(() =>
      useDragHandlers({ board, onMove, onMoveList: vi.fn() }),
    );

    act(() => result.current.handlers.onDragStart(pickUpCard));
    await act(async () => result.current.handlers.onDragEnd(dropOnDoing));

    expect(ids(result.current.groups.get('todo'))).toEqual(['a', 'b']);
  });

  it('does nothing when the card is dropped where it was', () => {
    const onMove = vi.fn();
    const { result } = renderHook(() =>
      useDragHandlers({ board, onMove, onMoveList: vi.fn() }),
    );

    act(() => result.current.handlers.onDragStart(pickUpCard));
    act(() =>
      result.current.handlers.onDragEnd({
        over: { id: a.id, data: { current: { type: 'card', card: a } } },
      } as unknown as DragEndEvent),
    );

    expect(onMove).not.toHaveBeenCalled();
    expect(ids(result.current.groups.get('todo'))).toEqual(['a', 'b']);
  });

  it('reorders lists and holds the new order until the move settles', async () => {
    const move = deferred();
    const { result } = renderHook(() =>
      useDragHandlers({ board, onMove: vi.fn(), onMoveList: move.fn }),
    );

    act(() => result.current.handlers.onDragStart(pickUpList));
    expect(result.current.active).toEqual({
      type: 'list',
      list: todo,
      cards: [a, b],
    });

    act(() => result.current.handlers.onDragEnd(dropOnDoing));

    expect(move.fn).toHaveBeenCalledWith({
      listId: 'todo',
      position: expect.any(String),
    });
    expect(ids(result.current.lists)).toEqual(['doing', 'todo']);
    expect(result.current.active).toBeNull();

    await act(async () => move.settle());

    expect(ids(result.current.lists)).toEqual(['todo', 'doing']);
  });
});
