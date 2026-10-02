import { useBoardMutation } from '@/features/boards';

import { listsApi } from '../api/lists.api';
import { repositionLists } from '../reducers';

export function useRepositionLists(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: listsApi.reposition,
    reducer: repositionLists,
    errorMessage: "Couldn't save the list order. Try again.",
  });
}
