import { useBoardMutation } from '@/features/boards';

import { checklistsApi } from '../api/checklists.api';
import { removeChecklist } from '../reducers';

export function useDeleteChecklist(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: checklistsApi.remove,
    reducer: removeChecklist,
    errorMessage: "Couldn't delete checklist. Try again.",
  });
}
