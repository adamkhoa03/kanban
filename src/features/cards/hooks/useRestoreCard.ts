import { useBoardMutation } from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { archiveCard } from '../reducers';

// Back to the list and slot it left
export function useRestoreCard(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: (cardId: string) =>
      cardsApi.setArchived({ cardId, archivedAt: null }),
    reducer: (board, cardId) =>
      archiveCard(board, { cardId, archivedAt: null }),
    errorMessage: "Couldn't restore card. Try again.",
  });
}
