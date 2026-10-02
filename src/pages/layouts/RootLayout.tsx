import { Outlet } from 'react-router';

export function RootLayout() {
  return <Outlet />;
}

// Shown while the session guard runs on first load: a storage read, so nothing to draw
export function RootHydrateFallback() {
  return null;
}
