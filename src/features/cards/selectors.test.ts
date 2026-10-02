import { describe, expect, it } from 'vitest';

import { buildCard } from '@/test/factories';

import { cardsByList } from './selectors';

describe('cardsByList', () => {
  it('groups cards per list and orders each group by position', () => {
    const cards = [
      buildCard({ id: 'c', listId: 'todo', position: 'a2' }),
      buildCard({ id: 'a', listId: 'todo', position: 'a0' }),
      buildCard({ id: 'd', listId: 'done', position: 'a0' }),
      buildCard({ id: 'b', listId: 'todo', position: 'a1' }),
    ];

    const groups = cardsByList(cards);

    expect(groups.get('todo')?.map((card) => card.id)).toEqual(['a', 'b', 'c']);
    expect(groups.get('done')?.map((card) => card.id)).toEqual(['d']);
  });

  it('breaks a position tie by id so the order never flips', () => {
    const cards = [
      buildCard({ id: 'z', listId: 'todo', position: 'a0' }),
      buildCard({ id: 'y', listId: 'todo', position: 'a0' }),
    ];

    expect(
      cardsByList(cards)
        .get('todo')
        ?.map((card) => card.id),
    ).toEqual(['y', 'z']);
  });

  it('leaves archived cards out', () => {
    const cards = [
      buildCard({ id: 'live', listId: 'todo' }),
      buildCard({
        id: 'gone',
        listId: 'todo',
        archivedAt: '2026-01-01T00:00:00Z',
      }),
    ];

    expect(
      cardsByList(cards)
        .get('todo')
        ?.map((card) => card.id),
    ).toEqual(['live']);
  });
});
