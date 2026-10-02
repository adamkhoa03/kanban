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
};
