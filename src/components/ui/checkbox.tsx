import { Check } from 'lucide-react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Checkbox({
  className,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        'focus-ring flex size-4 shrink-0 items-center justify-center rounded-sm border border-gray-7 bg-gray-3 text-white transition-colors duration-120 ease-out hover:border-gray-8 disabled:pointer-events-none disabled:opacity-50 data-[state=checked]:border-accent-9 data-[state=checked]:bg-accent-9',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex">
        <Check className="size-3" strokeWidth={2.5} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
