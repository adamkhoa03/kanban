import { useContext } from 'react';

import { SessionContext } from '../context';

// The layout provides a session only while signed-in pages are mounted.
export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession requires a signed-in route.');
  return { session, user: session.user };
}
