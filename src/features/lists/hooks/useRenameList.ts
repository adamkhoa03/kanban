import { useBoardMutation } from '@/features/boards';

import { listsApi } from '../api/lists.api';
import { renameList } from '../reducers';

export function useRenameList(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: listsApi.rename,
    reducer: renameList,
    errorMessage: "Couldn't rename list. Try again.",
  });
}
