import { useBoardMutation } from '@/features/boards';
import { toast } from '@/lib/toast';

import { cardsApi } from '../api/cards.api';
import { archiveCard } from '../reducers';

// Archiving can be undone from its toast; the undo is the same write with
// archivedAt back to null
export function useArchiveCard(boardId: string) {
  const restore = useBoardMutation({
    boardId,
    mutationFn: cardsApi.setArchived,
    reducer: archiveCard,
    errorMessage: "Couldn't restore card. Try again.",
  });

  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.setArchived,
    reducer: archiveCard,
    errorMessage: "Couldn't archive card. Try again.",
    onSuccess: (_result, { cardId }) => {
      toast({
        title: 'Card archived',
        action: {
          label: 'Undo',
          onClick: () => restore.mutate({ cardId, archivedAt: null }),
        },
      });
    },
  });
}
