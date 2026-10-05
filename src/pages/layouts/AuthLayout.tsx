import { Outlet } from 'react-router';

import { CommandPalette } from '@/features/command-palette';

// The session guard lives in this route's loader, see app/routes.tsx. The
// palette and its shortcuts are here so every signed-in page has them.
export function AuthLayout() {
  return (
    <>
      <Outlet />
      <CommandPalette />
    </>
  );
}
