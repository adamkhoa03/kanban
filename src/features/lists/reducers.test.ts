import { describe, expect, it } from 'vitest';

import { buildBoardDetail, buildCard, buildList } from '@/test/factories';

import {
  moveList,
  newList,
  removeList,
  renameList,
  upsertList,
} from './reducers';

const todo = buildList({ id: 'todo', title: 'To do', position: 'a0' });
const doing = buildList({ id: 'doing', title: 'Doing', position: 'a1' });
const done = buildList({ id: 'done', title: 'Done', position: 'a2' });
const board = buildBoardDetail({
  lists: [todo, doing, done],
  cards: [
    buildCard({ id: 'a', listId: 'todo' }),
    buildCard({ id: 'b', listId: 'doing' }),
  ],
});

const ids = (lists: { id: string }[]) => lists.map((list) => list.id);

describe('newList', () => {
  it('lands after the last list of the board', () => {
    const list = newList(board, 'Later');

    expect(list).toMatchObject({ boardId: board.id, title: 'Later' });
    expect(list.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(list.position > done.position).toBe(true);
  });

  it('works on a board without lists', () => {
    expect(newList(buildBoardDetail(), 'First').position).toBeTypeOf('string');
  });
});

describe('upsertList', () => {
  it('inserts a new list in position order', () => {
    const between = buildList({ id: 'between', position: 'a0V' });
    expect(ids(upsertList(board, between).lists)).toEqual([
      'todo',
      'between',
      'doing',
      'done',
    ]);
  });

  it('replaces an existing list in place', () => {
    const renamed = { ...doing, title: 'In progress' };
    const next = upsertList(board, renamed);

    expect(next.lists).toHaveLength(3);
    expect(next.lists[1]).toEqual(renamed);
  });
});

describe('renameList', () => {
  it('changes only the title', () => {
    const next = renameList(board, { listId: 'todo', title: 'Backlog' });
    expect(next.lists[0]).toEqual({ ...todo, title: 'Backlog' });
    expect(next.lists.slice(1)).toEqual([doing, done]);
  });
});

describe('moveList', () => {
  it('re-sorts the lists after the position changes', () => {
    const next = moveList(board, { listId: 'done', position: 'Zz' });
    expect(ids(next.lists)).toEqual(['done', 'todo', 'doing']);
  });
});

describe('removeList', () => {
  it('drops the list and its cards', () => {
    const next = removeList(board, 'todo');
    expect(ids(next.lists)).toEqual(['doing', 'done']);
    expect(next.cards.map((card) => card.id)).toEqual(['b']);
  });
});
