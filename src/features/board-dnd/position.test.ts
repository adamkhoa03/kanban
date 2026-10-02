import { describe, expect, it } from 'vitest';

import { byPosition, positionBetween } from './position';

describe('positionBetween', () => {
  it('produces a key that sorts between its neighbours', () => {
    const key = positionBetween('a0', 'a1');
    expect(key > 'a0' && key < 'a1').toBe(true);
  });

  it('extends the sequence at either edge', () => {
    expect(positionBetween('a2', null) > 'a2').toBe(true);
    expect(positionBetween(null, 'a0') < 'a0').toBe(true);
    expect(positionBetween(null, null)).toBeTypeOf('string');
  });

  it('keeps working after many inserts into the same gap', () => {
    let after = 'a1';
    const keys: string[] = [];
    for (let i = 0; i < 50; i++) {
      after = positionBetween('a0', after);
      keys.push(after);
    }
    const sorted = [...keys].sort();
    expect(sorted).toEqual([...keys].reverse());
  });
});

describe('byPosition', () => {
  it('orders by position, then by id for equal positions', () => {
    const items = [
      { id: 'b', position: 'a1' },
      { id: 'z', position: 'a0' },
      { id: 'y', position: 'a0' },
    ];
    expect([...items].sort(byPosition).map((item) => item.id)).toEqual([
      'y',
      'z',
      'b',
    ]);
  });
});
