import { useSuspenseQuery } from '@tanstack/react-query';

import { boardQueries } from '../api/boards.queries';

// Facade for the board route. Realtime is set up in BoardPage: its reducers
// come from features that import this one, so here it would be an import cycle.
export function useBoard(boardId: string) {
  const { data } = useSuspenseQuery(boardQueries.detail(boardId));
  return { board: data };
}
