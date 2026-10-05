import { useBoardMutation } from '@/features/boards';

import { labelsApi } from '../api/labels.api';
import { detachLabel } from '../reducers';

export function useDetachLabel(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: labelsApi.detach,
    reducer: detachLabel,
    errorMessage: "Couldn't remove the label. Try again.",
  });
}
