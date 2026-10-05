import { lazy, Suspense } from 'react';

import { Skeleton } from '@/components/ui/skeleton';

import { useCardDetail } from './context';

const DescriptionEditor = lazy(() => import('./DescriptionEditor'));

export function Description() {
  const { card, actions } = useCardDetail();

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-base font-medium">Description</h3>
      <Suspense fallback={<Skeleton className="h-20" />}>
        <DescriptionEditor
          value={card.description}
          onSave={(description) =>
            actions.updateCard({ cardId: card.id, description })
          }
        />
      </Suspense>
    </section>
  );
}
