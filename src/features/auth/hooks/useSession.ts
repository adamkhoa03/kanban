import { useSuspenseQuery } from '@tanstack/react-query';

import { authQueries } from '../api/auth.queries';

// For signed-in pages: the layout loader has already turned away anyone
// without a session, so it is always there
export function useSession() {
  const { data } = useSuspenseQuery(authQueries.session());
  return { session: data!, user: data!.user };
}
