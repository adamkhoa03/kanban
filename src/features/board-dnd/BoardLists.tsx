import {
  horizontalListSortingStrategy,
  SortableContext,
} from '@dnd-kit/sortable';
import { useMemo, type ReactNode } from 'react';

import type { List } from '@/features/lists';

type BoardListsProps = {
  lists: List[];
  children: ReactNode;
};

// Sortable context for the columns; they shuffle sideways while one is dragged
export function BoardLists({ lists, children }: BoardListsProps) {
  const ids = useMemo(() => lists.map((list) => list.id), [lists]);

  return (
    <SortableContext items={ids} strategy={horizontalListSortingStrategy}>
      {children}
    </SortableContext>
  );
}
