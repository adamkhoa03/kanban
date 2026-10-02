import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';

import type { List } from '../types';

type ListColumnProps = {
  list: List;
  count: number;
  children: ReactNode;
};

export function ListColumn({ list, count, children }: ListColumnProps) {
  return (
    <section
      aria-label={list.title}
      className="flex max-h-full w-68 shrink-0 flex-col rounded-lg bg-gray-2 p-2"
    >
      <header className="flex h-9 shrink-0 items-center gap-2 px-1">
        <h2 className="truncate text-base font-medium">{list.title}</h2>
        <Badge>{count}</Badge>
      </header>
      <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
        {children}
      </div>
    </section>
  );
}
