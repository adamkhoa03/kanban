import { useOptimisticMutation } from '@/hooks/useOptimisticMutation';

import { boardQueries } from '../api/boards.queries';
import type { BoardDetail } from '../types';

type Options<TInput, TResult> = {
  boardId: string;
  mutationFn: (input: TInput) => Promise<TResult>;
  // Pure reducer applied to the cached board before the request goes out
  reducer: (board: BoardDetail, input: TInput) => BoardDetail;
  errorMessage: string;
  onSuccess?: (result: TResult, input: TInput) => void;
};

// Every write to an open board goes through here
export function useBoardMutation<TInput, TResult = void>({
  boardId,
  ...options
}: Options<TInput, TResult>) {
  return useOptimisticMutation<BoardDetail, TInput, TResult>({
    queryKey: boardQueries.detail(boardId).queryKey,
    ...options,
  });
}
