import { useQueryClient } from '@tanstack/react-query';

import { boardQueries, removeBoard, type Board } from '@/features/boards';
import { useOptimisticMutation } from '@/hooks/useOptimisticMutation';

import { boardMembersApi } from '../api/members.api';
import type { MemberRef } from '../types';

// The caller leaves the board page first; this drops the board from the list
export function useLeaveBoard() {
  const queryClient = useQueryClient();

  return useOptimisticMutation<Board[], MemberRef>({
    queryKey: boardQueries.list().queryKey,
    mutationFn: boardMembersApi.remove,
    reducer: (boards, { boardId }) => removeBoard(boards, boardId),
    errorMessage: "Couldn't leave the board. Try again.",
    onSuccess: (_result, { boardId }) =>
      queryClient.removeQueries({
        queryKey: boardQueries.detail(boardId).queryKey,
      }),
  });
}
