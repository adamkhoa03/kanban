import { useBoardMutation } from '@/features/boards';

import { cardAssigneesApi } from '../api/members.api';
import { assignCard } from '../reducers';

export function useAssignCard(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: cardAssigneesApi.assign,
    reducer: assignCard,
    errorMessage: "Couldn't assign the card. Try again.",
  });
}
