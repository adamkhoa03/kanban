import { useNavigate, useSearchParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { LoginForm, safeRedirect, useSignInWithGoogle } from '@/features/auth';

// Offline mode has no Google to go to; the demo account signs in instead
const offline = import.meta.env.DEV && import.meta.env.VITE_API_MOCK === 'true';

export function Component() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = safeRedirect(params.get('redirect'));
  const google = useSignInWithGoogle();

  const googleButton = (
    <Button
      variant="secondary"
      className="w-full"
      disabled={offline}
      loading={google.isPending}
      onClick={() => google.mutate(next)}
    >
      Continue with Google
    </Button>
  );

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="flex w-full max-w-90 flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-base font-medium text-text-muted">Kanban</span>
          <h1 className="text-xl font-semibold">Sign in</h1>
        </div>
        {offline ? (
          <Tooltip content="Not available offline">
            <span className="flex">{googleButton}</span>
          </Tooltip>
        ) : (
          googleButton
        )}
        <div
          aria-hidden
          className="flex items-center gap-3 text-xs text-text-muted"
        >
          <span className="h-px flex-1 bg-gray-6" />
          or
          <span className="h-px flex-1 bg-gray-6" />
        </div>
        <LoginForm onSignedIn={() => void navigate(next, { replace: true })} />
        {offline && (
          <p className="text-sm text-text-muted">
            Offline mode: sign in with demo@kanban.local / demo.
          </p>
        )}
      </div>
    </main>
  );
}
