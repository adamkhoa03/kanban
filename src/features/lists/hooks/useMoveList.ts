import { useQueryClient } from '@tanstack/react-query';

import { rebalance } from '@/features/board-dnd/position';
import {
  boardQueries,
  useBoardMutation,
  type BoardDetail,
} from '@/features/boards';

import { listsApi } from '../api/lists.api';
import { moveList } from '../reducers';
import { useRepositionLists } from './useRepositionLists';

export function useMoveList(boardId: string) {
  const queryClient = useQueryClient();
  const reposition = useRepositionLists(boardId);

  return useBoardMutation({
    boardId,
    mutationFn: listsApi.move,
    reducer: moveList,
    errorMessage: "Couldn't move list. Try again.",
    // Same upkeep as useMoveCard, for the lists themselves
    onSuccess: () => {
      const board = queryClient.getQueryData<BoardDetail>(
        boardQueries.detail(boardId).queryKey,
      );
      const fresh = board && rebalance(board.lists);
      if (fresh) reposition.mutate(fresh);
    },
  });
}
