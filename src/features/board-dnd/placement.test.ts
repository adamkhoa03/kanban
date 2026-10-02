import { describe, expect, it } from 'vitest';

import { cardsByList } from '@/features/cards';
import { buildCard } from '@/test/factories';

import { applyPreview, dropPlacement, locateCard } from './placement';

const a = buildCard({ id: 'a', listId: 'todo', position: 'a0' });
const b = buildCard({ id: 'b', listId: 'todo', position: 'a1' });
const c = buildCard({ id: 'c', listId: 'todo', position: 'a2' });
const d = buildCard({ id: 'd', listId: 'doing', position: 'a0' });

const groups = () => cardsByList([a, b, c, d]);
const ids = (cards?: { id: string }[]) => cards?.map((card) => card.id);

describe('locateCard', () => {
  it('finds the list and index of a card', () => {
    expect(locateCard(groups(), 'c')).toEqual({ listId: 'todo', index: 2 });
    expect(locateCard(groups(), 'nope')).toBeNull();
  });
});

describe('applyPreview', () => {
  it('moves the card into the hovered list at the hovered index', () => {
    const next = applyPreview(groups(), a, { listId: 'doing', index: 1 });

    expect(ids(next.get('todo'))).toEqual(['b', 'c']);
    expect(ids(next.get('doing'))).toEqual(['d', 'a']);
  });

  it('can target a list that has no cards yet', () => {
    const next = applyPreview(groups(), a, { listId: 'done', index: 0 });
    expect(ids(next.get('done'))).toEqual(['a']);
  });

  it('returns the groups untouched without a preview', () => {
    const current = groups();
    expect(applyPreview(current, a, null)).toBe(current);
  });
});

describe('dropPlacement', () => {
  it('takes the slot of the card it was dropped on, like a sortable list does', () => {
    // a dragged down onto c ends up below c
    const down = dropPlacement(groups(), a, { listId: 'todo', cardId: 'c' });
    expect(down?.listId).toBe('todo');
    expect(down && down.position > 'a2').toBe(true);

    // c dragged up onto a ends up above a
    const up = dropPlacement(groups(), c, { listId: 'todo', cardId: 'a' });
    expect(up && up.position < 'a0').toBe(true);

    // b dropped onto c lands between c and nothing: strictly after c
    const middle = dropPlacement(groups(), b, { listId: 'todo', cardId: 'c' });
    expect(middle && middle.position > 'a2').toBe(true);
  });

  it('is a no-op when the card is dropped where it already is', () => {
    expect(
      dropPlacement(groups(), b, { listId: 'todo', cardId: 'b' }),
    ).toBeNull();
    expect(dropPlacement(groups(), b, { listId: 'todo' })).toBeNull();
  });

  it('keys a card dropped into another list after the preview placed it', () => {
    const previewed = applyPreview(groups(), a, { listId: 'doing', index: 0 });

    const placement = dropPlacement(previewed, a, { listId: 'doing' });

    expect(placement?.listId).toBe('doing');
    expect(placement && placement.position < 'a0').toBe(true);
  });

  it('appends to an empty list', () => {
    const previewed = applyPreview(groups(), a, { listId: 'done', index: 0 });
    expect(dropPlacement(previewed, a, { listId: 'done' })).toEqual({
      listId: 'done',
      position: expect.any(String),
    });
  });
});
