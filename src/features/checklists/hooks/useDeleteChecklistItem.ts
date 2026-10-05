import { useBoardMutation } from '@/features/boards';

import { checklistsApi } from '../api/checklists.api';
import { removeChecklistItem } from '../reducers';

export function useDeleteChecklistItem(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: checklistsApi.removeItem,
    reducer: removeChecklistItem,
    errorMessage: "Couldn't delete item. Try again.",
  });
}
