import { useBoardMutation } from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { removeCard } from '../reducers';

export function useDeleteCard(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.remove,
    reducer: removeCard,
    errorMessage: "Couldn't delete card. Try again.",
  });
}
