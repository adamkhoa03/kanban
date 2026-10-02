import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip } from '@/components/ui/tooltip';

import type { List } from '../types';

type ListMenuProps = {
  list: List;
  cardCount: number;
  onRename: () => void;
  onDelete: () => void;
};

function cardsNote(count: number) {
  if (count === 0) return 'It has no cards.';
  if (count === 1) return 'Its card is deleted with it.';
  return `Its ${count} cards are deleted with it.`;
}

export function ListMenu({
  list,
  cardCount,
  onRename,
  onDelete,
}: ListMenuProps) {
  const [confirming, setConfirming] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // The chosen action runs once the menu has closed, so the menu does not pull
  // focus back to its trigger from the rename input or the dialog
  const afterClose = useRef<(() => void) | null>(null);

  return (
    <>
      <DropdownMenu>
        <Tooltip content="List actions">
          <DropdownMenuTrigger asChild>
            <Button
              ref={triggerRef}
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${list.title}`}
              icon={<Ellipsis />}
            />
          </DropdownMenuTrigger>
        </Tooltip>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={(event) => {
            if (!afterClose.current) return;
            event.preventDefault();
            afterClose.current();
            afterClose.current = null;
          }}
        >
          <DropdownMenuItem
            onSelect={() => {
              afterClose.current = onRename;
            }}
          >
            <Pencil />
            Rename
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="danger"
            onSelect={() => {
              afterClose.current = () => setConfirming(true);
            }}
          >
            <Trash2 />
            Delete list
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{list.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              {cardsNote(cardCount)} This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="danger" onClick={onDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
