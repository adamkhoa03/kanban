import type { QueryClient } from '@tanstack/react-query';
import { redirect, type LoaderFunctionArgs } from 'react-router';

import { paths } from '@/app/paths';

import { authQueries } from './api/auth.queries';

// Guard for the layout route above every signed-in page
export const requireSession =
  (queryClient: QueryClient) =>
  async ({ request }: LoaderFunctionArgs) => {
    const session = await queryClient.ensureQueryData(authQueries.session());
    if (session) return null;
    const from = new URL(request.url);
    const redirectTo = encodeURIComponent(from.pathname + from.search);
    throw redirect(`${paths.login()}?redirect=${redirectTo}`);
  };

// Only a `redirect` that stays on this site is followed
export function safeRedirect(target: string | null) {
  return target && target.startsWith('/') && !target.startsWith('//')
    ? target
    : paths.boards();
}

// Someone already signed in has no business on the login page
export const redirectWhenSignedIn =
  (queryClient: QueryClient) =>
  async ({ request }: LoaderFunctionArgs) => {
    const session = await queryClient.ensureQueryData(authQueries.session());
    if (!session) return null;
    throw redirect(
      safeRedirect(new URL(request.url).searchParams.get('redirect')),
    );
  };
