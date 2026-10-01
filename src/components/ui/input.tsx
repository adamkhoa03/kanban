import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

const inputVariants = cva(
  'flex items-center gap-2 rounded-sm border border-gray-7 bg-gray-3 text-gray-12 transition-colors duration-120 ease-out focus-ring-within hover:border-gray-8 has-[input:disabled]:pointer-events-none has-[input:disabled]:opacity-50 has-[[aria-invalid=true]]:border-red-8 has-[[aria-invalid=true]]:outline-red-8 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      size: {
        sm: 'h-7 px-2 text-base',
        md: 'h-8 px-2.5 text-md',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type InputProps = Omit<ComponentProps<'input'>, 'size'> &
  VariantProps<typeof inputVariants> & {
    invalid?: boolean;
    startSlot?: ReactNode;
    endSlot?: ReactNode;
  };

export function Input({
  size,
  invalid = false,
  startSlot,
  endSlot,
  className,
  ...props
}: InputProps) {
  return (
    <div className={cn(inputVariants({ size }), className)}>
      {startSlot && <span className="flex text-gray-11">{startSlot}</span>}
      <input
        className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-gray-11"
        aria-invalid={invalid || undefined}
        {...props}
      />
      {endSlot && <span className="flex text-gray-11">{endSlot}</span>}
    </div>
  );
}
