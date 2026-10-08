import { describe, expect, it } from 'vitest';

import { db } from './data';

const REST = 'http://localhost:54321/rest/v1';
const SINGLE = { Accept: 'application/vnd.pgrst.object+json' };
const REPRESENTATION = {
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

describe('mock PostgREST', () => {
  it('filters, orders and embeds children', async () => {
    const boardId = db.boards[0].id;
    const res = await fetch(
      `${REST}/boards?select=id,name,lists(id,title),cards(id,list_id)&id=eq.${boardId}`,
      { headers: SINGLE },
    );

    expect(res.status).toBe(200);
    const board = await res.json();
    expect(board).toMatchObject({ id: boardId, name: 'Product launch' });
    expect(board.lists.map((list: { title: string }) => list.title)).toEqual([
      'To do',
      'Doing',
      'Done',
    ]);
    expect(board.cards).toHaveLength(5);
    expect(Object.keys(board.cards[0])).toEqual(['id', 'list_id']);

    const ordered = await fetch(
      `${REST}/lists?select=title&board_id=eq.${boardId}&order=position.desc`,
    );
    expect(await ordered.json()).toEqual([
      { title: 'Done' },
      { title: 'Doing' },
      { title: 'To do' },
    ]);
  });

  it('answers a single-object request with PGRST116 when nothing matches', async () => {
    const res = await fetch(`${REST}/boards?select=*&id=eq.missing`, {
      headers: SINGLE,
    });
    expect(res.status).toBe(406);
    expect(await res.json()).toMatchObject({ code: 'PGRST116' });
  });

  it('inserts, updates and deletes rows', async () => {
    const list = db.lists[0];
    const before = db.cards.length;
    const created = await fetch(`${REST}/cards?select=*`, {
      method: 'POST',
      headers: { ...REPRESENTATION, ...SINGLE },
      body: JSON.stringify({
        list_id: list.id,
        board_id: list.board_id,
        title: 'New card',
        position: 'a2',
      }),
    });
    expect(created.status).toBe(201);
    const card = await created.json();
    expect(card).toMatchObject({ title: 'New card', description: null });
    expect(card.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(db.cards).toHaveLength(before + 1);

    const updated = await fetch(`${REST}/cards?id=eq.${card.id}&select=*`, {
      method: 'PATCH',
      headers: { ...REPRESENTATION, ...SINGLE },
      body: JSON.stringify({ title: 'Renamed' }),
    });
    expect(updated.status).toBe(200);
    expect(await updated.json()).toMatchObject({
      id: card.id,
      title: 'Renamed',
    });

    const deleted = await fetch(`${REST}/cards?id=eq.${card.id}`, {
      method: 'DELETE',
    });
    expect(deleted.status).toBe(204);
    expect(db.cards).toHaveLength(before);
  });

  it('rejects operators it does not emulate instead of guessing', async () => {
    const res = await fetch(`${REST}/cards?select=*&title=like.*launch*`);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ code: 'PGRST100' });
  });
});
