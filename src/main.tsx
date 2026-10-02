import '@fontsource-variable/inter';
import '@/styles/globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';

import { Providers } from '@/app/providers';
import { createAppRouter } from '@/app/router';
import { createQueryClient } from '@/lib/query-client';

// Dev-only: both checks are compile-time constants, so the mocks never reach a build
if (import.meta.env.DEV && import.meta.env.VITE_API_MOCK === 'true') {
  const { signInDemoUser } = await import('@/mocks/demo-session');
  await signInDemoUser();
}

// Created once here so loaders (via createRoutes) and components share the same cache
const queryClient = createQueryClient();
const router = createAppRouter(queryClient);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers queryClient={queryClient}>
      <RouterProvider router={router} />
    </Providers>
  </StrictMode>,
);
