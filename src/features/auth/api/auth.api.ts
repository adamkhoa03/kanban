import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';

export const authApi = {
  // Reads the persisted session; no request goes out when there is none
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new ApiError(error.code, error.message);
    return data.session;
  },
};
