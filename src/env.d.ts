interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string;
  // "true" answers every Supabase call from src/mocks during development
  readonly VITE_API_MOCK?: string;
}
