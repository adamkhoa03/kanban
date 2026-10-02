import { useQueryClient } from '@tanstack/react-query';

import { rebalance } from '@/features/board-dnd/position';
import {
  boardQueries,
  useBoardMutation,
  type BoardDetail,
} from '@/features/boards';

import { cardsApi } from '../api/cards.api';
import { moveCard } from '../reducers';
import { cardsByList } from '../selectors';
import { useRepositionCards } from './useRepositionCards';

export function useMoveCard(boardId: string) {
  const queryClient = useQueryClient();
  const reposition = useRepositionCards(boardId);

  return useBoardMutation({
    boardId,
    mutationFn: cardsApi.move,
    reducer: moveCard,
    errorMessage: "Couldn't move card. Try again.",
    // Once the move is in, a target list whose keys grew long or collided is rekeyed
    onSuccess: (_result, input) => {
      const board = queryClient.getQueryData<BoardDetail>(
        boardQueries.detail(boardId).queryKey,
      );
      const cards = board
        ? cardsByList(board.cards).get(input.listId)
        : undefined;
      const fresh = cards && rebalance(cards);
      if (fresh) reposition.mutate(fresh);
    },
  });
}
