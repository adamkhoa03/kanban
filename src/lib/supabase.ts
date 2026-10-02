import { createClient } from '@supabase/supabase-js';

// Gets the generated Database type once the project is linked (pnpm db:types)
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
