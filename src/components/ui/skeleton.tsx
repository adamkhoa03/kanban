import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// A grey block the size of what is loading; still, not pulsing (DESIGN section 1)
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn('rounded-md bg-gray-3', className)}
      {...props}
    />
  );
}
