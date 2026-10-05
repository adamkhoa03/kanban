import { useBoardMutation } from '@/features/boards';

import { cardAssigneesApi } from '../api/members.api';
import { unassignCard } from '../reducers';

export function useUnassignCard(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: cardAssigneesApi.unassign,
    reducer: unassignCard,
    errorMessage: "Couldn't unassign the card. Try again.",
  });
}
