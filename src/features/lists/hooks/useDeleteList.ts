import { useBoardMutation } from '@/features/boards';

import { listsApi } from '../api/lists.api';
import { removeList } from '../reducers';

export function useDeleteList(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: listsApi.remove,
    reducer: removeList,
    errorMessage: "Couldn't delete list. Try again.",
  });
}
