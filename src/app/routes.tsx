import type { RouteObject } from 'react-router';

import { requireSession } from '@/features/auth';
import { AuthLayout } from '@/pages/layouts/AuthLayout';
import { RootErrorBoundary } from '@/pages/layouts/RootErrorBoundary';
import { RootHydrateFallback, RootLayout } from '@/pages/layouts/RootLayout';

export function createRoutes(): RouteObject[] {
  return [
    {
      path: '/',
      Component: RootLayout,
      HydrateFallback: RootHydrateFallback,
      ErrorBoundary: RootErrorBoundary,
      children: [
        { path: 'login', lazy: () => import('@/pages/LoginPage') },
        { path: 'invite/:token', lazy: () => import('@/pages/InvitePage') },
        {
          // Layout route without `path`: guards everything below, adds nothing to the URL
          loader: requireSession,
          Component: AuthLayout,
          children: [
            { index: true, lazy: () => import('@/pages/BoardsPage') },
            { path: 'b/:boardId', lazy: () => import('@/pages/BoardPage') },
          ],
        },
      ],
    },
  ];
}
