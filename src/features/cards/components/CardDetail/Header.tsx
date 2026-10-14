import { ChevronDown, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { DialogClose, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip } from '@/components/ui/tooltip';
import { positionBetween } from '@/features/board-dnd/position';
import { useInlineEdit } from '@/hooks/useInlineEdit';

import { cardsByList } from '../../selectors';
import { useCardDetail } from './context';

// The list (a menu to move the card), the title that edits in place, the way out
export function Header() {
  const { board, card, list, actions } = useCardDetail();

  // Moving lands the card at the end of the other list
  const moveTo = (listId: string) => {
    if (listId === card.listId) return;
    const last = cardsByList(board.cards).get(listId)?.at(-1);
    actions.moveCard({
      cardId: card.id,
      listId,
      position: positionBetween(last?.position ?? null, null),
    });
  };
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Move card, now in ${list?.title ?? 'no list'}`}
              className="focus-ring flex max-w-full items-center gap-1 self-start rounded-sm text-xs text-text-muted transition-colors duration-120 ease-out hover:text-text"
            >
              <span className="truncate">{list?.title ?? 'No list'}</span>
              <ChevronDown className="size-3 shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Move to list</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={card.listId} onValueChange={moveTo}>
              {board.lists.map((option) => (
                <DropdownMenuRadioItem key={option.id} value={option.id}>
                  {option.title}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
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
