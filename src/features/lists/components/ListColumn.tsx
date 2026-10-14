import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import type { List } from '../types';
import { columnSize } from './column-size';

type ListColumnProps = ComponentProps<'section'> & {
  list: List;
  // The slot a column left behind while it is being dragged: same size, no content
  placeholder?: boolean;
};

// Presentational column; the board attaches its drop target through `ref`
export function ListColumn({
  list,
  placeholder = false,
  className,
  children,
  ...props
}: ListColumnProps) {
  return (
    <section
      aria-label={list.title}
      // So a shortcut can tell which column has the focus
      data-list-id={list.id}
      className={cn(
        'flex max-h-full flex-col rounded-lg bg-gray-2 p-2',
        columnSize,
        placeholder &&
          'border border-dashed border-gray-7 bg-transparent *:invisible',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

// Title row; the board hangs its drag handle and menu in here
export function ListColumnHeader({
  className,
  ...props
}: ComponentProps<'header'>) {
  return (
    <header
      className={cn('flex h-9 shrink-0 items-center gap-2 px-1', className)}
      {...props}
    />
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
