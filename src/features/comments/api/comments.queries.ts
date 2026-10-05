import { queryOptions } from '@tanstack/react-query';

import { commentsApi } from './comments.api';

export const commentQueries = {
  all: () => ['comments'] as const,
  list: (cardId: string) =>
    queryOptions({
      queryKey: [...commentQueries.all(), cardId] as const,
      queryFn: () => commentsApi.list(cardId),
    }),
};
