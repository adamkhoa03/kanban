import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { db } from '@/mocks/data';
import { server } from '@/test/msw/server';

import { cardsApi } from './cards.api';

describe('cardsApi.move', () => {
  it('writes the new list and position of the card', async () => {
    const card = db.cards[0];
    const target = db.lists[2];

    await cardsApi.move({ cardId: card.id, listId: target.id, position: 'a9' });

    expect(db.cards.find((row) => row.id === card.id)).toMatchObject({
      list_id: target.id,
      position: 'a9',
    });
  });

  it('turns a PostgREST error into an ApiError with its code', async () => {
    server.use(
      http.patch('*/rest/v1/cards', () =>
        HttpResponse.json(
          { code: '42501', message: 'permission denied for table cards' },
          { status: 403 },
        ),
      ),
    );

    await expect(
      cardsApi.move({
        cardId: db.cards[0].id,
        listId: db.lists[1].id,
        position: 'a0',
      }),
    ).rejects.toMatchObject({ name: 'ApiError', code: '42501' });
  });
});
