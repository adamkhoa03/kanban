import { Clock, SquareCheck } from 'lucide-react';
import type { ComponentProps } from 'react';

import { AvatarGroup } from '@/components/ui/avatar-group';
import { swatchColorClasses } from '@/components/ui/label-colors';
import { Tooltip } from '@/components/ui/tooltip';
import type { CardMeta } from '@/features/boards';
import { cn } from '@/lib/utils';

import { describeDue } from '../due';
import type { Card } from '../types';
import { cardFrame } from './card-frame';

type CardItemProps = ComponentProps<'article'> & {
  card: Card;
  // Labels, assignees and checklist progress; left out, the card is title only
  meta?: CardMeta;
  placeholder?: boolean;
  overlay?: boolean;
};

const MAX_LABEL_BARS = 4;

const dueTone = {
  overdue: 'text-red-11',
  soon: 'text-amber-11',
  normal: '',
};

export function CardItem({
  card,
  meta,
  placeholder = false,
  overlay = false,
  className,
  ...props
}: CardItemProps) {
  const state = placeholder ? 'placeholder' : overlay ? 'overlay' : 'idle';
  const due = card.dueAt ? describeDue(card.dueAt) : null;
  const labels = meta?.labels ?? [];
  const assignees = meta?.assignees ?? [];
  const checklist = meta?.checklist ?? null;
  const hasFooter = due !== null || checklist !== null || assignees.length > 0;

  return (
    <article
      className={cn('focus-ring', cardFrame({ state }), className)}
      {...props}
    >
      <div className={cn(placeholder && 'invisible')}>
        {labels.length > 0 && (
          <div className="mb-1.5 flex items-center gap-1">
            {labels.slice(0, MAX_LABEL_BARS).map((label) => (
              <span
                key={label.id}
                title={label.name}
                className={cn(
                  'h-1 w-8 rounded-full',
                  swatchColorClasses[label.color],
                )}
              />
            ))}
            {labels.length > MAX_LABEL_BARS && (
              <span className="text-xs text-text-muted tabular-nums">
                +{labels.length - MAX_LABEL_BARS}
              </span>
            )}
          </div>
        )}
        <p className="line-clamp-3">{card.title}</p>
        {hasFooter && (
          <div className="mt-1.5 flex items-center gap-2 text-xs text-text-muted tabular-nums [&_svg]:size-3.5">
            {due && (
              <Tooltip content={due.full}>
                <span
                  className={cn('flex items-center gap-1', dueTone[due.tone])}
                >
                  <Clock />
                  {due.label}
                </span>
              </Tooltip>
            )}
            {checklist && (
              <span
                className={cn(
                  'flex items-center gap-1',
                  checklist.done === checklist.total && 'text-grass-11',
                )}
              >
                <SquareCheck />
                {checklist.done}/{checklist.total}
              </span>
            )}
            {assignees.length > 0 && (
              <AvatarGroup
                size={20}
                className="ml-auto"
                people={assignees.map((profile) => ({
                  id: profile.id,
                  name: profile.displayName,
                  src: profile.avatarUrl,
                }))}
              />
            )}
          </div>
        )}
      </div>
    </article>
  );
}
