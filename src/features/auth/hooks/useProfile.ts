import { useQuery } from '@tanstack/react-query';

import { authQueries } from '../api/auth.queries';

export function useProfile(userId: string) {
  return useQuery(authQueries.profile(userId));
}
