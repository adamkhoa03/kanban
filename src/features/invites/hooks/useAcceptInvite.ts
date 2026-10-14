import { useMutation, useQueryClient } from '@tanstack/react-query';

import { boardQueries } from '@/features/boards';

import { invitesApi } from '../api/invites.api';

export function useAcceptInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: invitesApi.accept,
    meta: {
      errorMessage: "Couldn't join the board. The link may have expired.",
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: boardQueries.list().queryKey }),
  });
}
