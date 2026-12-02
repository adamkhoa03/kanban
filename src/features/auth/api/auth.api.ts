import type { Session } from '@supabase/supabase-js';

import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';

type PasswordCredentials = { email: string; password: string };

export const authApi = {
  // Reads the persisted session; no request goes out when there is none
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new ApiError(error.code, error.message);
    return data.session;
  },

  async signInWithPassword(credentials: PasswordCredentials) {
    const { data, error } = await supabase.auth.signInWithPassword(credentials);
    if (error) throw new ApiError(error.code, error.message);
    return data.session;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw new ApiError(error.code, error.message);
  },

  // Fires on sign in, sign out and token refresh; returns the unsubscribe
  onAuthStateChange(callback: (session: Session | null) => void) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      callback(session),
    );
    return () => data.subscription.unsubscribe();
  },
};
