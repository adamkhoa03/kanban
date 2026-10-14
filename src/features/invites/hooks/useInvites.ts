import { useQuery } from '@tanstack/react-query';

import { inviteQueries } from '../api/invites.queries';

export function useInvites(boardId: string) {
  return useQuery(inviteQueries.list(boardId));
}
