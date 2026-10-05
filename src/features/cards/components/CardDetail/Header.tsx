import { ChevronRight, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { DialogClose, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip } from '@/components/ui/tooltip';
import { useInlineEdit } from '@/hooks/useInlineEdit';

import { useCardDetail } from './context';

// List breadcrumb, the title that edits in place, and the way out
export function Header() {
  const { card, list, actions } = useCardDetail();
  const edit = useInlineEdit({
    value: card.title,
    onCommit: (title) => actions.renameCard({ cardId: card.id, title }),
  });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(edit.editing);

  useEffect(() => {
    if (wasEditing.current && !edit.editing) buttonRef.current?.focus();
    wasEditing.current = edit.editing;
  }, [edit.editing]);

  return (
    <header className="flex items-start gap-3 border-b px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-1 text-xs text-text-muted">
          <span className="truncate">{list?.title ?? 'No list'}</span>
          <ChevronRight className="size-3 shrink-0" />
        </div>
        <DialogTitle className="sr-only">{card.title}</DialogTitle>
        {edit.editing ? (
          <Textarea
            variant="plain"
            aria-label="Card title"
            className="text-lg font-medium"
            {...edit.inputProps}
          />
        ) : (
          <h2 className="text-lg font-medium">
            <button
              ref={buttonRef}
              type="button"
              className="focus-ring block w-full rounded-sm text-left"
              onClick={edit.start}
            >
              {card.title}
            </button>
          </h2>
        )}
      </div>
      <Tooltip content="Close" shortcut="esc">
        <DialogClose asChild>
          <Button variant="ghost" size="icon" aria-label="Close" icon={<X />} />
        </DialogClose>
      </Tooltip>
    </header>
  );
}
