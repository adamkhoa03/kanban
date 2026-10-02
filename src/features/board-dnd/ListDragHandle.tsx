import { GripVertical } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Tooltip } from '@/components/ui/tooltip';

type ListDragHandleProps = ComponentProps<'button'> & {
  title: string;
};

// The keyboard way to pick a column up. Pointer users drag the header itself,
// so the grip stays out of sight until it is focused.
export function ListDragHandle({ title, ...props }: ListDragHandleProps) {
  return (
    <Tooltip content="Move list" shortcut="space">
      <button
        type="button"
        aria-label={`Move ${title}`}
        className="focus-ring sr-only rounded-sm text-text-muted focus-visible:not-sr-only focus-visible:flex focus-visible:size-7 focus-visible:shrink-0 focus-visible:items-center focus-visible:justify-center [&_svg]:size-4"
        {...props}
      >
        <GripVertical />
      </button>
    </Tooltip>
  );
}
