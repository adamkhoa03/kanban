import { useBoardMutation } from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { repositionCards } from '../reducers';

export function useRepositionCards(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.reposition,
    reducer: repositionCards,
    errorMessage: "Couldn't save the card order. Try again.",
  });
}
