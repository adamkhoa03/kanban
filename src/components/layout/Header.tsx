import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// The 48px bar at the top of every signed-in page
export function Header({ className, ...props }: ComponentProps<'header'>) {
  return (
    <header
      className={cn(
        'flex h-12 shrink-0 items-center gap-3 border-b bg-bg px-4',
        className,
      )}
      {...props}
    />
  );
}
