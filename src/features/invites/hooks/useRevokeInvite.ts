import { useOptimisticMutation } from '@/hooks/useOptimisticMutation';

import { invitesApi } from '../api/invites.api';
import { inviteQueries } from '../api/invites.queries';
import { removeInvite } from '../reducers';
import type { Invite } from '../types';

export function useRevokeInvite(boardId: string) {
  return useOptimisticMutation<Invite[], string>({
    queryKey: inviteQueries.list(boardId).queryKey,
    mutationFn: invitesApi.revoke,
    reducer: removeInvite,
    errorMessage: "Couldn't revoke the link. Try again.",
  });
}
