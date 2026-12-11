import type { QueryClient } from '@tanstack/react-query';
import type { RouteObject } from 'react-router';

import { redirectWhenSignedIn, requireSession } from '@/features/auth/loaders';
import { boardLoader, boardsLoader } from '@/features/boards/loaders';
import { RootErrorBoundary } from '@/pages/layouts/RootErrorBoundary';
import { RootHydrateFallback, RootLayout } from '@/pages/layouts/RootLayout';

export function createRoutes(queryClient: QueryClient): RouteObject[] {
  return [
    {
      path: '/',
      Component: RootLayout,
      HydrateFallback: RootHydrateFallback,
      ErrorBoundary: RootErrorBoundary,
      children: [
        {
          path: 'login',
          loader: redirectWhenSignedIn(queryClient),
          lazy: () => import('@/pages/LoginPage'),
        },
        {
          // Layout route without `path`: guards everything below, adds nothing to the URL
          loader: requireSession(queryClient),
          lazy: async () => ({
            Component: (await import('@/pages/layouts/AuthLayout')).AuthLayout,
          }),
          children: [
            {
              index: true,
              loader: boardsLoader(queryClient),
              lazy: () => import('@/pages/BoardsPage'),
            },
            {
              path: 'b/:boardId',
              loader: boardLoader(queryClient),
              lazy: () => import('@/pages/BoardPage'),
            },
            // Signed out, the guard sends you to log in and back here
            { path: 'invite/:token', lazy: () => import('@/pages/InvitePage') },
          ],
        },
      ],
    },
  ];
}
