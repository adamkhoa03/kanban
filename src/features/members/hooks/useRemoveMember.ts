import { useBoardMutation } from '@/features/boards';

import { boardMembersApi } from '../api/members.api';
import { removeMember } from '../reducers';

export function useRemoveMember(boardId: string) {
  return useBoardMutation({
    boardId,
    mutationFn: boardMembersApi.remove,
    reducer: removeMember,
    errorMessage: "Couldn't remove the member. Try again.",
  });
}
