import { useBoardMutation } from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { updateCard } from '../reducers';

export function useUpdateCard(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.update,
    reducer: updateCard,
    errorMessage: "Couldn't update card. Try again.",
  });
}
