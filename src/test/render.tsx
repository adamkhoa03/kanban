import type { QueryClient } from '@tanstack/react-query';
import {
  render,
  renderHook,
  type RenderHookOptions,
  type RenderOptions,
} from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';

import { Providers } from '@/app/providers';
import { createQueryClient } from '@/lib/query-client';

// Retries would only slow the failure paths down
export function createTestQueryClient() {
  return createQueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

type WithQueryClient = { queryClient?: QueryClient };

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <Providers queryClient={queryClient}>{children}</Providers>;
  };
}

export function renderWithProviders(
  ui: ReactElement,
  {
    queryClient = createTestQueryClient(),
    ...options
  }: RenderOptions & WithQueryClient = {},
) {
  return {
    queryClient,
    ...render(ui, { wrapper: wrapperFor(queryClient), ...options }),
  };
}

export function renderHookWithProviders<Result, Props>(
  hook: (props: Props) => Result,
  {
    queryClient = createTestQueryClient(),
    ...options
  }: RenderHookOptions<Props> & WithQueryClient = {},
) {
  return {
    queryClient,
    ...renderHook(hook, { wrapper: wrapperFor(queryClient), ...options }),
  };
}
