import { Outlet } from 'react-router';

// The session guard lives in this route's loader, see app/routes.tsx
export function AuthLayout() {
  return <Outlet />;
}
