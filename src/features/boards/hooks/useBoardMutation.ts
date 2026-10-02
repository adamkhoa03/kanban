import { useMutation, useQueryClient } from '@tanstack/react-query';

import { boardQueries } from '../api/boards.queries';
import type { BoardDetail } from '../types';

type Options<TInput, TResult> = {
  boardId: string;
  mutationFn: (input: TInput) => Promise<TResult>;
  // Pure reducer applied to the cached board before the request goes out
  reducer: (board: BoardDetail, input: TInput) => BoardDetail;
  // Toast shown when the request fails, once the cache has rolled back
  errorMessage: string;
  onSuccess?: (result: TResult, input: TInput) => void;
};

// The recipe every board write follows: cancel in-flight fetches, snapshot,
// apply the reducer, roll back on error. The final invalidate is a safety net;
// realtime normally confirms the cache first.
export function useBoardMutation<TInput, TResult = void>({
  boardId,
  mutationFn,
  reducer,
  errorMessage,
  onSuccess,
}: Options<TInput, TResult>) {
  const queryClient = useQueryClient();
  const { queryKey } = boardQueries.detail(boardId);

  return useMutation({
    mutationFn,
    meta: { errorMessage },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<BoardDetail>(queryKey);
      queryClient.setQueryData<BoardDetail>(queryKey, (board) =>
        board ? reducer(board, input) : board,
      );
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous)
        queryClient.setQueryData(queryKey, context.previous);
    },
    onSuccess: (result, input) => onSuccess?.(result, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
