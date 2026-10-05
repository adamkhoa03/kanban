import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { authApi } from '../api/auth.api';
import { authQueries } from '../api/auth.queries';

// Keeps the session query in step with Supabase: sign in, sign out, token
// refresh and the return from Google all land in the cache from here
export function useAuthStateSync() {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      authApi.onAuthStateChange((session) => {
        queryClient.setQueryData(authQueries.session().queryKey, session);
      }),
    [queryClient],
  );
}
