import { useBoardMutation } from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { upsertCard } from '../reducers';

export function useCreateCard(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.create,
    reducer: upsertCard,
    errorMessage: "Couldn't add card. Try again.",
  });
}
