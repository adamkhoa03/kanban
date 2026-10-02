import { authApi } from '@/features/auth';

import { DEMO_LOGIN } from './data';

// Offline mode signs the demo user in so the guarded pages open straight away
export async function signInDemoUser() {
  if (!(await authApi.getSession())) {
    await authApi.signInWithPassword(DEMO_LOGIN);
  }
}
