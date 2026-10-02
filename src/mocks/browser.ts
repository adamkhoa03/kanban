import { setupWorker } from 'msw/browser';

import { authApi } from '@/features/auth';

import { DEMO_LOGIN } from './data';
import { handlers } from './handlers';

// Offline mode: every Supabase call is answered from the in-memory data, and the
// demo user is signed in so the guarded pages open straight away
export async function startMockApi() {
  await setupWorker(...handlers).start({
    onUnhandledFrame: 'bypass',
    quiet: true,
  });
  if (!(await authApi.getSession())) {
    await authApi.signInWithPassword(DEMO_LOGIN);
  }
}
