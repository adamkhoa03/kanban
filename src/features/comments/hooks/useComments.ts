import { useQuery } from '@tanstack/react-query';

import { commentQueries } from '../api/comments.queries';

export function useComments(cardId: string) {
  return useQuery(commentQueries.list(cardId));
}
