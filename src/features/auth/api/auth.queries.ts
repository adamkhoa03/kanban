import { queryOptions } from '@tanstack/react-query';

import { authApi } from './auth.api';
import { profilesApi } from './profiles.api';

export const authQueries = {
  all: () => ['auth'] as const,
  // Never stale on its own: useAuthStateSync writes every change into it
  session: () =>
    queryOptions({
      queryKey: [...authQueries.all(), 'session'] as const,
      queryFn: authApi.getSession,
      staleTime: Infinity,
    }),
  profile: (userId: string) =>
    queryOptions({
      queryKey: [...authQueries.all(), 'profile', userId] as const,
      queryFn: () => profilesApi.get(userId),
    }),
};
