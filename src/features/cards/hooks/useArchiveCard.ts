import { useBoardMutation } from '@/features/boards';
import { toast } from '@/lib/toast';

import { cardsApi } from '../api/cards.api';
import { archiveCard } from '../reducers';
import { useRestoreCard } from './useRestoreCard';

// Can be undone from its toast
export function useArchiveCard(boardId: string) {
  const restore = useRestoreCard(boardId);

  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.setArchived,
    reducer: archiveCard,
    errorMessage: "Couldn't archive card. Try again.",
    onSuccess: (_result, { cardId }) => {
      toast({
        title: 'Card archived',
        action: { label: 'Undo', onClick: () => restore.mutate(cardId) },
      });
    },
  });
}
