import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { Toaster } from '@/components/ui/toast';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useAuthStateSync } from '@/features/auth/hooks/useAuthStateSync';

type ProvidersProps = {
  queryClient: QueryClient;
  children: ReactNode;
};

// Needs the QueryClient from context, hence a child of the provider
function AuthStateSync() {
  useAuthStateSync();
  return null;
}

export function Providers({ queryClient, children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthStateSync />
        {children}
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
