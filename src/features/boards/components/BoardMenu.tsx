import { Archive, Ellipsis, Pencil, Trash2 } from 'lucide-react';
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
import { useMenuFollowUp } from '@/hooks/useMenuFollowUp';

import type { Board } from '../types';

type BoardMenuProps = {
  board: Board;
  onRename: () => void;
  onShowArchived: () => void;
  onDelete: () => void;
};

export function BoardMenu({
  board,
  onRename,
  onShowArchived,
  onDelete,
}: BoardMenuProps) {
  const [confirming, setConfirming] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const followUp = useMenuFollowUp();

  return (
    <>
      <DropdownMenu>
        <Tooltip content="Board actions">
          <DropdownMenuTrigger asChild>
            <Button
              ref={triggerRef}
              variant="ghost"
              size="icon"
              aria-label="Board actions"
              icon={<Ellipsis />}
            />
          </DropdownMenuTrigger>
        </Tooltip>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={followUp.onCloseAutoFocus}
        >
          <DropdownMenuItem onSelect={followUp.defer(onRename)}>
            <Pencil />
            Rename board
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={followUp.defer(onShowArchived)}>
            <Archive />
            Archived cards
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="danger"
            onSelect={followUp.defer(() => setConfirming(true))}
          >
            <Trash2 />
            Delete board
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
            <AlertDialogTitle>Delete “{board.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Its lists and cards are deleted with it. This cannot be undone.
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
