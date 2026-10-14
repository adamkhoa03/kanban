import { useQuery } from '@tanstack/react-query';

import { inviteQueries } from '../api/invites.queries';

export function useInvitePreview(inviteId: string) {
  return useQuery(inviteQueries.preview(inviteId));
}
