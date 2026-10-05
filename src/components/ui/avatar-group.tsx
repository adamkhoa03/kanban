import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import { Avatar } from './avatar';

const overflowVariants = cva(
  'inline-flex shrink-0 items-center justify-center rounded-full bg-gray-4 font-medium text-gray-11 tabular-nums select-none',
  {
    variants: {
      size: {
        20: 'size-5 text-2xs',
        24: 'size-6 text-2xs',
        32: 'size-8 text-sm',
      },
    },
    defaultVariants: { size: 24 },
  },
);

export type Person = { id: string; name: string; src?: string | null };

type AvatarGroupProps = ComponentProps<'div'> &
  VariantProps<typeof overflowVariants> & {
    people: Person[];
    // Avatars shown before the rest collapse into "+n"
    max?: number;
  };

// Overlapping avatars: assignees on a card, people on the board
export function AvatarGroup({
  people,
  max = 3,
  size,
  className,
  ...props
}: AvatarGroupProps) {
  const shown = people.length > max ? people.slice(0, max - 1) : people;
  const rest = people.length - shown.length;

  return (
    <div
      className={cn(
        'flex items-center -space-x-1 *:ring-2 *:ring-bg',
        className,
      )}
      {...props}
    >
      {shown.map((person) => (
        <Avatar
          key={person.id}
          name={person.name}
          src={person.src}
          size={size}
        />
      ))}
      {rest > 0 && (
        <span
          className={overflowVariants({ size })}
          aria-label={`${rest} more`}
          title={people
            .slice(shown.length)
            .map((person) => person.name)
            .join(', ')}
        >
          +{rest}
        </span>
      )}
    </div>
  );
}
