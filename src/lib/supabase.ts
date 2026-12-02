import { createClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database.types';

// Offline mode answers every request in-process, see src/mocks. Both checks are
// compile-time constants, so the mocks never end up in a build. No realtime here.
export const offline =
  import.meta.env.DEV && import.meta.env.VITE_API_MOCK === 'true';

const mockFetch = offline
  ? (await import('@/mocks/fetch')).mockFetch
  : undefined;

export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: { detectSessionInUrl: false },
    global: { fetch: mockFetch },
  },
);
