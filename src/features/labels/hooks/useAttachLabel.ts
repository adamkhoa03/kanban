import { useBoardMutation } from '@/features/boards';

import { labelsApi } from '../api/labels.api';
import { attachLabel } from '../reducers';

export function useAttachLabel(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: labelsApi.attach,
    reducer: attachLabel,
    errorMessage: "Couldn't add the label. Try again.",
  });
}
