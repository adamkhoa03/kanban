import { useMutation } from '@tanstack/react-query';

import { authApi } from '../api/auth.api';

// Success never resolves here: the page leaves for Google and the session
// arrives on the way back, through useAuthStateSync
export function useSignInWithGoogle() {
  return useMutation({
    mutationFn: authApi.signInWithGoogle,
    meta: { errorMessage: "Couldn't start signing in with Google. Try again." },
  });
}
