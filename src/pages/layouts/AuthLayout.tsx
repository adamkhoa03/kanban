import { useSuspenseQuery } from '@tanstack/react-query';
import { Navigate, Outlet, useLocation } from 'react-router';

import { paths } from '@/app/paths';
import { authQueries, SessionContext } from '@/features/auth';
import { CommandPalette } from '@/features/command-palette';

// The loader guards initial access; this also unmounts signed-in pages as
// soon as the session ends, before their hooks can read a missing user.
export function AuthLayout() {
  const { data: session } = useSuspenseQuery(authQueries.session());
  const location = useLocation();

  if (!session) {
    const redirectTo = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${paths.login()}?redirect=${redirectTo}`} replace />;
  }

  return (
    <SessionContext value={session}>
      <Outlet />
      <CommandPalette />
    </SessionContext>
  );
}
