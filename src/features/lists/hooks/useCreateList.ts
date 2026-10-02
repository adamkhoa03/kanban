import { useBoardMutation } from '@/features/boards';

import { listsApi } from '../api/lists.api';
import { upsertList } from '../reducers';

export function useCreateList(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: listsApi.create,
    reducer: upsertList,
    errorMessage: "Couldn't add list. Try again.",
  });
}
