import { useOptimisticMutation } from '@/hooks/useOptimisticMutation';

import { invitesApi } from '../api/invites.api';
import { inviteQueries } from '../api/invites.queries';
import { addInvite } from '../reducers';
import type { Invite } from '../types';

export function useCreateInvite(boardId: string) {
  return useOptimisticMutation<Invite[], Invite>({
    queryKey: inviteQueries.list(boardId).queryKey,
    mutationFn: invitesApi.create,
    reducer: addInvite,
    errorMessage: "Couldn't create the link. Try again.",
  });
}
