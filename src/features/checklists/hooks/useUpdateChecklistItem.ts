import { useBoardMutation } from '@/features/boards';

import { checklistsApi } from '../api/checklists.api';
import { updateChecklistItem } from '../reducers';

export function useUpdateChecklistItem(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: checklistsApi.updateItem,
    reducer: updateChecklistItem,
    errorMessage: "Couldn't update item. Try again.",
  });
}
