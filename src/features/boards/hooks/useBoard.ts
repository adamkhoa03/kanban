import { useSuspenseQuery } from '@tanstack/react-query';

import { boardQueries } from '../api/boards.queries';

// Facade for the board route; realtime and presence join here later
export function useBoard(boardId: string) {
  const { data } = useSuspenseQuery(boardQueries.detail(boardId));
  return { board: data };
}
