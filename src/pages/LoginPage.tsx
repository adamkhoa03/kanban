import { useNavigate, useSearchParams } from 'react-router';

import { LoginForm } from '@/features/auth/components/LoginForm';
import { safeRedirect } from '@/features/auth/loaders';

const offline = import.meta.env.DEV && import.meta.env.VITE_API_MOCK === 'true';

export function Component() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = safeRedirect(params.get('redirect'));

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="flex w-full max-w-90 flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-base font-medium text-text-muted">Kanban</span>
          <h1 className="text-xl font-semibold">Sign in</h1>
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
