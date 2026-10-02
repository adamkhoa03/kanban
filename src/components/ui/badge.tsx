import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1.5 text-xs font-medium tabular-nums',
  {
    variants: {
      variant: {
        count: 'bg-accent-9 text-white',
      },
    },
    defaultVariants: { variant: 'count' },
  },
);

type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

export function Badge({ variant, className, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
