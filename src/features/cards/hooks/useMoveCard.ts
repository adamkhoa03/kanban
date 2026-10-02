import { useBoardMutation } from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { moveCard } from '../reducers';

export function useMoveCard(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.move,
    reducer: moveCard,
    errorMessage: "Couldn't move card. Try again.",
  });
}
