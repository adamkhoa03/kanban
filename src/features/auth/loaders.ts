import { redirect, type LoaderFunctionArgs } from 'react-router';

import { paths } from '@/app/paths';

import { authApi } from './api/auth.api';

// Guard for the layout route above every signed-in page
export async function requireSession({ request }: LoaderFunctionArgs) {
  const session = await authApi.getSession();
  if (session) return null;
  const from = new URL(request.url);
  const redirectTo = encodeURIComponent(from.pathname + from.search);
  throw redirect(`${paths.login()}?redirect=${redirectTo}`);
}
