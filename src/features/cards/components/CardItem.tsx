import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import type { Card } from '../types';

type CardItemProps = ComponentProps<'article'> & {
  card: Card;
  // The slot a card left behind while it is being dragged: same size, no content
  placeholder?: boolean;
  // The copy that follows the pointer
  overlay?: boolean;
};

export function CardItem({
  card,
  placeholder = false,
  overlay = false,
  className,
  ...props
}: CardItemProps) {
  return (
    <article
      className={cn(
        'focus-ring rounded-md border bg-gray-3 px-2.5 py-2 text-base transition-colors duration-120 ease-out',
        !placeholder && !overlay && 'hover:bg-gray-4 hover:shadow-sm',
        placeholder && 'border-dashed border-gray-7',
        overlay && 'rotate-2 opacity-95 shadow-lg',
        className,
      )}
      {...props}
    >
      <p className={cn('line-clamp-3', placeholder && 'invisible')}>
        {card.title}
      </p>
    </article>
  );
}
