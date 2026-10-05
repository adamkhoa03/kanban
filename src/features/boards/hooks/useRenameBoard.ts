import { useQueryClient } from '@tanstack/react-query';

import { boardsApi } from '../api/boards.api';
import { boardQueries } from '../api/boards.queries';
import { renameBoardDetail } from '../reducers';
import { useBoardMutation } from './useBoardMutation';

// Renames from inside the board, so the open copy updates at once and the
// tile on the boards page catches up when that list is next shown
export function useRenameBoard(boardId: string) {
  const queryClient = useQueryClient();

  return useBoardMutation({
    boardId,
    mutationFn: boardsApi.rename,
    reducer: renameBoardDetail,
    errorMessage: "Couldn't rename board. Try again.",
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: boardQueries.list().queryKey }),
  });
}
