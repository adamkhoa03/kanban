import { paths } from '@/app/paths';
import { authApi } from '@/features/auth';

import { DEMO_LOGIN } from './data';

// Offline mode signs the demo user in so the guarded pages open straight away.
// Not on the login page itself, so signing out still shows it.
export async function signInDemoUser() {
  if (window.location.pathname === paths.login()) return;
  if (!(await authApi.getSession())) {
    await authApi.signInWithPassword(DEMO_LOGIN);
  }
}
