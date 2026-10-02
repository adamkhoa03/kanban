import { isRouteErrorResponse, useRouteError } from 'react-router';

import { Button } from '@/components/ui/button';

export function RootErrorBoundary() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  // Users never see error codes; developers get them in the console
  if (import.meta.env.DEV && !notFound) console.error(error);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8">
      <p className="text-md text-text-muted">
        {notFound ? 'This page does not exist.' : "Couldn't load this page."}
      </p>
      {!notFound && (
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Retry
        </Button>
      )}
    </main>
  );
}
