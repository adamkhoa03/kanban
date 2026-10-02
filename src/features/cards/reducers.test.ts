import { describe, expect, it } from 'vitest';

import { buildBoardDetail, buildCard } from '@/test/factories';

import { moveCard, removeCard, upsertCard } from './reducers';

const board = buildBoardDetail({
  cards: [
    buildCard({ id: 'a', listId: 'todo', position: 'a0' }),
    buildCard({ id: 'b', listId: 'todo', position: 'a1' }),
    buildCard({ id: 'c', listId: 'done', position: 'a0' }),
  ],
});

describe('moveCard', () => {
  it('changes only the moved card and returns a new board', () => {
    const next = moveCard(board, {
      cardId: 'a',
      listId: 'done',
      position: 'a1',
    });

    expect(next).not.toBe(board);
    expect(next.cards.find((card) => card.id === 'a')).toMatchObject({
      listId: 'done',
      position: 'a1',
    });
    expect(next.cards.filter((card) => card.id !== 'a')).toEqual(
      board.cards.filter((card) => card.id !== 'a'),
    );
  });
});

describe('upsertCard', () => {
  it('replaces an existing card in place', () => {
    const renamed = { ...board.cards[1], title: 'Renamed' };
    const next = upsertCard(board, renamed);

    expect(next.cards).toHaveLength(3);
    expect(next.cards[1]).toEqual(renamed);
  });

  it('appends a card it has not seen', () => {
    const fresh = buildCard({ id: 'd', listId: 'done' });
    expect(upsertCard(board, fresh).cards.at(-1)).toEqual(fresh);
  });

  it('is idempotent', () => {
    const once = upsertCard(board, board.cards[0]);
    expect(upsertCard(once, board.cards[0]).cards).toEqual(once.cards);
  });
});

describe('removeCard', () => {
  it('drops the card and leaves the rest untouched', () => {
    const next = removeCard(board, 'b');
    expect(next.cards.map((card) => card.id)).toEqual(['a', 'c']);
  });

  it('returns an equal board for an unknown id', () => {
    expect(removeCard(board, 'nope').cards).toEqual(board.cards);
  });
});
