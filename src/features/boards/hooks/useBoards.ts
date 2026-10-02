import { useSuspenseQuery } from '@tanstack/react-query';

import { boardQueries } from '../api/boards.queries';

export function useBoards() {
  const { data } = useSuspenseQuery(boardQueries.list());
  return { boards: data };
}
