import { queryOptions } from '@tanstack/react-query';

import { invitesApi } from './invites.api';

export const inviteQueries = {
  all: () => ['invites'] as const,
  list: (boardId: string) =>
    queryOptions({
      queryKey: [...inviteQueries.all(), 'list', boardId] as const,
      queryFn: () => invitesApi.list(boardId),
    }),
  preview: (inviteId: string) =>
    queryOptions({
      queryKey: [...inviteQueries.all(), 'preview', inviteId] as const,
      queryFn: () => invitesApi.preview(inviteId),
    }),
};
