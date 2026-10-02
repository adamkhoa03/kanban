import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// Sized by its content up to eight lines, then it scrolls
const textareaVariants = cva(
  'field-sizing-content block w-full resize-none outline-none placeholder:text-gray-11 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        // Framed like Input
        outline:
          'focus-ring max-h-43 rounded-sm border border-gray-7 bg-gray-3 px-2.5 py-1.25 text-md text-gray-12 transition-colors duration-120 ease-out hover:border-gray-8 aria-invalid:border-red-8 aria-invalid:outline-red-8',
        // Bare text for editing in place; whatever wraps it draws the frame
        plain: 'max-h-40 bg-transparent text-base',
      },
    },
    defaultVariants: { variant: 'outline' },
  },
);

type TextareaProps = ComponentProps<'textarea'> &
  VariantProps<typeof textareaVariants> & {
    invalid?: boolean;
  };

export function Textarea({
  variant,
  invalid = false,
  className,
  ...props
}: TextareaProps) {
  return (
    <textarea
      rows={1}
      className={cn(textareaVariants({ variant }), className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}
