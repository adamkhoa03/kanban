import { useOptimisticMutation } from '@/hooks/useOptimisticMutation';

import { boardsApi } from '../api/boards.api';
import { boardQueries } from '../api/boards.queries';
import { upsertBoard } from '../reducers';
import type { Board, CreateBoardInput } from '../types';

export function useCreateBoard() {
  return useOptimisticMutation<Board[], CreateBoardInput>({
    queryKey: boardQueries.list().queryKey,
    mutationFn: boardsApi.create,
    reducer: upsertBoard,
    errorMessage: "Couldn't create board. Try again.",
  });
}
