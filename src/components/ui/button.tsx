import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import { Slot } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'focus-ring inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors duration-120 ease-out select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-accent-9 text-white hover:bg-accent-10',
        secondary: 'bg-gray-3 text-gray-12 hover:bg-gray-4 active:bg-gray-5',
        ghost: 'text-gray-11 hover:bg-gray-3 hover:text-gray-12',
        danger: 'bg-red-9 text-white hover:bg-red-10',
      },
      size: {
        sm: 'h-7 px-2 text-base',
        md: 'h-8 px-3 text-md',
        // Icon only: needs an aria-label and a Tooltip
        icon: 'size-7 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    icon?: ReactNode;
    loading?: boolean;
  };

export function Button({
  asChild = false,
  variant,
  size,
  icon,
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';
  // Without an icon to swap, the label stays in the layout so the width holds
  const spinnerOverLabel = loading && !icon && !asChild;

  return (
    <Comp
      className={cn(
        buttonVariants({ variant, size }),
        spinnerOverLabel && 'relative',
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && icon ? <LoaderCircle className="animate-spin" /> : icon}
      {spinnerOverLabel ? (
        <>
          <span className="invisible">{children}</span>
          <LoaderCircle className="absolute animate-spin" />
        </>
      ) : (
        <Slot.Slottable>{children}</Slot.Slottable>
      )}
    </Comp>
  );
}
