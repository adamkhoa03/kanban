import { useBoardMutation } from '@/features/boards';

import { labelsApi } from '../api/labels.api';
import { upsertLabel } from '../reducers';

export function useCreateLabel(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: labelsApi.create,
    reducer: upsertLabel,
    errorMessage: "Couldn't create label. Try again.",
  });
}
