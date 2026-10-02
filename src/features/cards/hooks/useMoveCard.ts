import { useMutation, useQueryClient } from '@tanstack/react-query';

import { boardQueries, type BoardDetail } from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { moveCard } from '../reducers';

// Optimistic move: cancel in-flight fetches, snapshot, apply the reducer, roll back on error.
// The final invalidate is a safety net; realtime normally confirms the cache first.
export function useMoveCard(boardId: string) {
  const queryClient = useQueryClient();
  const { queryKey } = boardQueries.detail(boardId);

  return useMutation({
    mutationFn: cardsApi.move,
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<BoardDetail>(queryKey);
      queryClient.setQueryData<BoardDetail>(queryKey, (board) =>
        board ? moveCard(board, input) : board,
      );
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous)
        queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
