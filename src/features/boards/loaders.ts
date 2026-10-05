import type { QueryClient } from '@tanstack/react-query';
import type { LoaderFunctionArgs } from 'react-router';

import { boardQueries } from './api/boards.queries';

// Loaders only warm the cache; components still subscribe to it and get realtime updates

export const boardsLoader = (queryClient: QueryClient) => async () => {
  await Promise.all([
    queryClient.ensureQueryData(boardQueries.list()),
    queryClient.ensureQueryData(boardQueries.workspace()),
  ]);
  return null;
};

export const boardLoader =
  (queryClient: QueryClient) =>
  async ({ params }: LoaderFunctionArgs) => {
    if (!params.boardId) throw new Response('Not found', { status: 404 });
    await queryClient.ensureQueryData(boardQueries.detail(params.boardId));
    return null;
  };
