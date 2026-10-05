import { useSuspenseQuery } from '@tanstack/react-query';

import { boardQueries } from '../api/boards.queries';

export function useWorkspace() {
  const { data } = useSuspenseQuery(boardQueries.workspace());
  return { workspace: data };
}
