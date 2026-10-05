import { useQuery } from '@tanstack/react-query';

import { activityQueries } from '../api/activities.queries';

export function useCardActivities(cardId: string) {
  return useQuery(activityQueries.card(cardId));
}
