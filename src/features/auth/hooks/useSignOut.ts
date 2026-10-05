import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { paths } from '@/app/paths';

import { authApi } from '../api/auth.api';

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authApi.signOut,
    meta: { errorMessage: "Couldn't sign out. Try again." },
    // Nothing in the cache belongs to whoever signs in next
    onSuccess: () => {
      queryClient.clear();
      void navigate(paths.login(), { replace: true });
    },
  });
}
