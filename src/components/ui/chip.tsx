import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { labelColorClasses, type LabelColor } from './label-colors';

type ChipProps = ComponentProps<'span'> & {
  // From the label palette; left out, the chip is grey
  color?: LabelColor;
  // Something before the text, e.g. an avatar
  icon?: ReactNode;
  // When given, the chip ends in an X that calls it
  onRemove?: () => void;
};

// A label on a card or a filter that is on; step 3 and 11 of its color
export function Chip({
  color,
  icon,
  onRemove,
  className,
  children,
  ...props
}: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5 max-w-full items-center gap-1 rounded-sm px-1.5 text-sm font-medium',
        color ? labelColorClasses[color] : 'bg-gray-3 text-gray-11',
        className,
      )}
      {...props}
    >
      {icon}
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
