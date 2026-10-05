import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip } from '@/components/ui/tooltip';
import type { ChecklistItem } from '@/features/checklists';
import { useInlineEdit } from '@/hooks/useInlineEdit';
import { cn } from '@/lib/utils';

type ChecklistItemRowProps = {
  item: ChecklistItem;
  onToggle: (done: boolean) => void;
  onRename: (text: string) => void;
  onDelete: () => void;
};

// One line of a checklist: tick it, click the text to edit it, X to drop it
export function ChecklistItemRow({
  item,
  onToggle,
  onRename,
  onDelete,
}: ChecklistItemRowProps) {
  const edit = useInlineEdit({ value: item.text, onCommit: onRename });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(edit.editing);

  useEffect(() => {
    if (wasEditing.current && !edit.editing) buttonRef.current?.focus();
    wasEditing.current = edit.editing;
  }, [edit.editing]);

  return (
    <li className="group flex items-start gap-2 rounded-md px-1 py-1 hover:bg-gray-3">
      <Checkbox
        aria-label={item.text}
        checked={item.done}
        onCheckedChange={(checked) => onToggle(checked === true)}
        className="mt-0.5"
      />
      {edit.editing ? (
        <Textarea
          variant="plain"
          aria-label="Item text"
          className="flex-1"
          {...edit.inputProps}
        />
      ) : (
        <button
          ref={buttonRef}
          type="button"
          className={cn(
            'focus-ring min-w-0 flex-1 rounded-sm text-left text-base',
            item.done && 'text-text-muted line-through',
          )}
          onClick={edit.start}
        >
          {item.text}
        </button>
      )}
      <Tooltip content="Delete item">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete ${item.text}`}
          icon={<X />}
          className="-my-1 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          onClick={onDelete}
        />
      </Tooltip>
    </li>
  );
}
