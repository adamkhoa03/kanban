import { cva, type VariantProps } from 'class-variance-authority';
import { Avatar as AvatarPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import { LABEL_COLORS, labelColorClasses } from './label-colors';

const avatarVariants = cva(
  'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium select-none',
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

// The same name always lands on the same color
function colorOf(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return LABEL_COLORS[Math.abs(hash) % LABEL_COLORS.length];
}

// First letters of the first and last word, or the first two letters of a single word
function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = Array.from(words[0]);
  if (words.length === 1) return first.slice(0, 2).join('').toUpperCase();
  const last = Array.from(words[words.length - 1]);
  return (first[0] + last[0]).toUpperCase();
}

type AvatarProps = Omit<
  ComponentProps<typeof AvatarPrimitive.Root>,
  'children'
> &
  VariantProps<typeof avatarVariants> & {
    name: string;
    src?: string | null;
  };

export function Avatar({ name, src, size, className, ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      role="img"
      aria-label={name}
      className={cn(
        avatarVariants({ size }),
        labelColorClasses[colorOf(name)],
        className,
      )}
      {...props}
    >
      {src && (
        <AvatarPrimitive.Image
          src={src}
          alt=""
          className="size-full object-cover"
        />
      )}
      {/* with an image on the way, wait a beat so the initials do not flash */}
      <AvatarPrimitive.Fallback delayMs={src ? 600 : undefined}>
        {initialsOf(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
