import { describe, expect, it } from 'vitest';

import { db } from '@/mocks/data';

import { boardsApi } from './boards.api';

describe('boardsApi', () => {
  it('lists boards as camelCase DTOs', async () => {
    const boards = await boardsApi.list();
    expect(boards).toHaveLength(db.boards.length);
    expect(boards).toContainEqual({
      id: db.boards[0].id,
      workspaceId: db.workspaces[0].id,
      name: 'Product launch',
      bg: null,
    });
  });

  it('loads a board with its lists sorted by position and its cards flat', async () => {
    // The server may hand lists back in any order
    db.lists.reverse();

    const board = await boardsApi.getById(db.boards[0].id);

    expect(board.name).toBe('Product launch');
    expect(board.lists.map((list) => list.title)).toEqual([
      'To do',
      'Doing',
      'Done',
    ]);
    expect(board.cards).toHaveLength(5);
    expect(board.cards[0]).toEqual({
      id: db.cards[0].id,
      listId: db.cards[0].list_id,
      boardId: board.id,
      title: 'Write launch checklist',
      description: null,
      dueAt: null,
      position: 'a0',
      archivedAt: null,
    });
  });

  it('throws an ApiError carrying the PostgREST code for an unknown board', async () => {
    await expect(boardsApi.getById('missing')).rejects.toMatchObject({
      name: 'ApiError',
      code: 'PGRST116',
    });
  });
});
