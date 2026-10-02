import { useBoardMutation } from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { renameCard } from '../reducers';

export function useRenameCard(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.rename,
    reducer: renameCard,
    errorMessage: "Couldn't rename card. Try again.",
  });
}
