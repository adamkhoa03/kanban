import { useBoardMutation } from '@/features/boards';

import { listsApi } from '../api/lists.api';
import { moveList } from '../reducers';

export function useMoveList(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: listsApi.move,
    reducer: moveList,
    errorMessage: "Couldn't move list. Try again.",
  });
}
