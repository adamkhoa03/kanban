import { queryOptions } from '@tanstack/react-query';

import { boardsApi } from './boards.api';

// The only place board query keys are spelled out
export const boardQueries = {
  all: () => ['boards'] as const,
  list: () =>
    queryOptions({
      queryKey: [...boardQueries.all(), 'list'] as const,
      queryFn: boardsApi.list,
    }),
  detail: (boardId: string) =>
    queryOptions({
      queryKey: [...boardQueries.all(), 'detail', boardId] as const,
      queryFn: () => boardsApi.getById(boardId),
      staleTime: 30_000,
    }),
};
