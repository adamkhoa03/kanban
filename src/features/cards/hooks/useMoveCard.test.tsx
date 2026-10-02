import { waitFor } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { boardQueries, type BoardDetail } from '@/features/boards';
import { db } from '@/mocks/data';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/render';

import { useMoveCard } from './useMoveCard';

const boardId = db.boards[0].id;

async function setup() {
  const { result, queryClient } = renderHookWithProviders(() =>
    useMoveCard(boardId),
  );
  const board = await queryClient.fetchQuery(boardQueries.detail(boardId));
  const readBoard = () =>
    queryClient.getQueryData<BoardDetail>(
      boardQueries.detail(boardId).queryKey,
    );
  return { result, board, readBoard };
}

describe('useMoveCard', () => {
  // The dev-only console.error of the rejected move is expected
  afterEach(() => vi.restoreAllMocks());

  it('moves the card in the cache before the server answers', async () => {
    server.use(
      http.patch('*/rest/v1/cards', async () => {
        await delay(300);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { result, board, readBoard } = await setup();
    const card = board.cards[0];
    const target = board.lists[2];

    result.current.mutate({
      cardId: card.id,
      listId: target.id,
      position: 'a9',
    });

    await waitFor(() =>
      expect(readBoard()?.cards.find((c) => c.id === card.id)).toMatchObject({
        listId: target.id,
        position: 'a9',
      }),
    );
    expect(result.current.isPending).toBe(true);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('rolls the cache back when the server rejects the move', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    server.use(
      http.patch('*/rest/v1/cards', () =>
        HttpResponse.json(
          { code: '42501', message: 'permission denied for table cards' },
          { status: 403 },
        ),
      ),
    );
    const { result, board, readBoard } = await setup();
    const card = board.cards[0];

    result.current.mutate({
      cardId: card.id,
      listId: board.lists[2].id,
      position: 'a9',
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({
      name: 'ApiError',
      code: '42501',
    });
    expect(readBoard()?.cards.find((c) => c.id === card.id)).toEqual(card);
  });
});
