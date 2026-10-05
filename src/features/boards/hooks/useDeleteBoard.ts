import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { paths } from '@/app/paths';
import { useOptimisticMutation } from '@/hooks/useOptimisticMutation';

import { boardsApi } from '../api/boards.api';
import { boardQueries } from '../api/boards.queries';
import { removeBoard } from '../reducers';
import type { Board } from '../types';

// Deleted from inside the board, so it leaves for the boards page as well
export function useDeleteBoard() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useOptimisticMutation<Board[], string>({
    queryKey: boardQueries.list().queryKey,
    mutationFn: boardsApi.remove,
    reducer: removeBoard,
    errorMessage: "Couldn't delete board. Try again.",
    onSuccess: (_result, boardId) => {
      queryClient.removeQueries({
        queryKey: boardQueries.detail(boardId).queryKey,
      });
      void navigate(paths.boards(), { replace: true });
    },
  });
}
