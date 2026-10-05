import { useBoardMutation } from '@/features/boards';

import { checklistsApi } from '../api/checklists.api';
import { upsertChecklist } from '../reducers';

export function useCreateChecklist(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: checklistsApi.create,
    reducer: upsertChecklist,
    errorMessage: "Couldn't add checklist. Try again.",
  });
}
