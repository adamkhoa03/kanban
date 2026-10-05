import {
  MutationCache,
  QueryClient,
  type QueryClientConfig,
} from '@tanstack/react-query';

import { toast } from './toast';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      // Shown in the toast when the mutation fails; false when the caller
      // shows the failure itself, e.g. inline in a form
      errorMessage?: string | false;
    };
  }
}

// Every failed mutation surfaces as a toast; hooks only name the message.
// Users never see error codes, the console gets them in development.
export function createQueryClient(config: QueryClientConfig = {}) {
  return new QueryClient({
    ...config,
    mutationCache: new MutationCache({
      onError: (error, _variables, _onMutateResult, mutation) => {
        if (import.meta.env.DEV) console.error(error);
        if (mutation.meta?.errorMessage === false) return;
        toast({
          variant: 'error',
          title:
            mutation.meta?.errorMessage ?? 'Something went wrong. Try again.',
        });
      },
    }),
  });
}
