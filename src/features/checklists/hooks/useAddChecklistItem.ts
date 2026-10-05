import { useBoardMutation } from '@/features/boards';

import { checklistsApi } from '../api/checklists.api';
import { upsertChecklistItem } from '../reducers';

export function useAddChecklistItem(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: checklistsApi.createItem,
    reducer: upsertChecklistItem,
    errorMessage: "Couldn't add item. Try again.",
  });
}
