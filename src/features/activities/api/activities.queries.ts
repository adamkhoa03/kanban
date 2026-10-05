import { queryOptions } from '@tanstack/react-query';

import { activitiesApi } from './activities.api';

export const activityQueries = {
  all: () => ['activities'] as const,
  card: (cardId: string) =>
    queryOptions({
      queryKey: [...activityQueries.all(), 'card', cardId] as const,
      queryFn: () => activitiesApi.listForCard(cardId),
    }),
};
