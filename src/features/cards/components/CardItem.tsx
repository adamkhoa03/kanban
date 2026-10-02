import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import type { Card } from '../types';
import { cardFrame } from './card-frame';

type CardItemProps = ComponentProps<'article'> & {
  card: Card;
  placeholder?: boolean;
  overlay?: boolean;
};

export function CardItem({
  card,
  placeholder = false,
  overlay = false,
  className,
  ...props
}: CardItemProps) {
  const state = placeholder ? 'placeholder' : overlay ? 'overlay' : 'idle';

  return (
    <article
      className={cn('focus-ring', cardFrame({ state }), className)}
      {...props}
    >
      <p className={cn('line-clamp-3', placeholder && 'invisible')}>
        {card.title}
      </p>
    </article>
  );
}
