import { useBoardMutation } from '@/features/boards';

import { checklistsApi } from '../api/checklists.api';
import { renameChecklist } from '../reducers';

export function useRenameChecklist(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: checklistsApi.rename,
    reducer: renameChecklist,
    errorMessage: "Couldn't rename checklist. Try again.",
  });
}
