import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { db } from '@/mocks/data';
import { server } from '@/test/msw/server';

import { listsApi } from './lists.api';

describe('listsApi', () => {
  it('creates the list under the id the caller chose', async () => {
    const board = db.boards[0];
    const id = '00000000-0000-4000-8000-000000000399';

    await listsApi.create({
      id,
      boardId: board.id,
      title: 'Later',
      position: 'a3',
    });

    expect(db.lists.find((row) => row.id === id)).toEqual({
      id,
      board_id: board.id,
      title: 'Later',
      position: 'a3',
    });
  });

  it('renames and moves a list', async () => {
    const list = db.lists[0];

    await listsApi.rename({ listId: list.id, title: 'Backlog' });
    await listsApi.move({ listId: list.id, position: 'a9' });

    expect(list).toMatchObject({ title: 'Backlog', position: 'a9' });
  });

  it('removes a list', async () => {
    const list = db.lists[2];

    await listsApi.remove(list.id);

    expect(db.lists.some((row) => row.id === list.id)).toBe(false);
  });

  it('turns a PostgREST error into an ApiError with its code', async () => {
    server.use(
      http.delete('*/rest/v1/lists', () =>
        HttpResponse.json(
          { code: '42501', message: 'permission denied for table lists' },
          { status: 403 },
        ),
      ),
    );

    await expect(listsApi.remove(db.lists[0].id)).rejects.toMatchObject({
      name: 'ApiError',
      code: '42501',
    });
  });
});
