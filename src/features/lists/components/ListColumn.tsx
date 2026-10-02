import type { ComponentProps } from 'react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import type { List } from '../types';

type ListColumnProps = ComponentProps<'section'> & {
  list: List;
  count: number;
};

// Presentational column; the board attaches its drop target through `ref`
export function ListColumn({
  list,
  count,
  className,
  children,
  ...props
}: ListColumnProps) {
  return (
    <section
      aria-label={list.title}
      className={cn(
        'flex max-h-full w-68 shrink-0 flex-col rounded-lg bg-gray-2 p-2',
        className,
      )}
      {...props}
    >
      <header className="flex h-9 shrink-0 items-center gap-2 px-1">
        <h2 className="truncate text-base font-medium">{list.title}</h2>
        <Badge>{count}</Badge>
      </header>
      {children}
    </section>
  );
}

// The scrolling card area
export function ListColumnBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex min-h-10 flex-col gap-2 overflow-y-auto', className)}
      {...props}
    />
  );
}
