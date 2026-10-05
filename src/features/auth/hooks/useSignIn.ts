import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authApi } from '../api/auth.api';
import { authQueries } from '../api/auth.queries';

// The form shows a failure inline, so no error toast for this one
export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.signInWithPassword,
    meta: { errorMessage: false },
    onSuccess: (session) =>
      queryClient.setQueryData(authQueries.session().queryKey, session),
  });
}
