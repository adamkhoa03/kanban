import { X } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import { labelColorClasses, type LabelColor } from './label-colors';

type ChipProps = ComponentProps<'span'> & {
  color: LabelColor;
  // When given, the chip ends in an X that calls it
  onRemove?: () => void;
};

// A label on a card or a filter that is on; step 3 and 11 of its color
export function Chip({
  color,
  onRemove,
  className,
  children,
  ...props
}: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5 max-w-full items-center gap-1 rounded-sm px-1.5 text-sm font-medium',
        labelColorClasses[color],
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${String(children)}`}
          className="focus-ring -mr-0.5 flex rounded-sm opacity-70 hover:opacity-100"
          onClick={onRemove}
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  );
}
