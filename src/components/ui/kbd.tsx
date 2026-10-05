import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// A key cap for shortcut hints beside menu items and in the command palette.
// Tooltips keep their bare kbd: a cap on their dark surface would be noise.
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-sm border bg-gray-3 px-1 font-mono text-xs text-gray-11 uppercase',
        className,
      )}
      {...props}
    />
  );
}

type KbdSequenceProps = ComponentProps<'span'> & {
  // Space separated keys, e.g. "g b"
  keys: string;
};

// One cap per key of a shortcut
export function KbdSequence({ keys, className, ...props }: KbdSequenceProps) {
  return (
    <span className={cn('flex gap-1', className)} {...props}>
      {keys.split(' ').map((key, index) => (
        <Kbd key={`${index}-${key}`}>{key}</Kbd>
      ))}
    </span>
  );
}
