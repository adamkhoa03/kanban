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
import { cn } from '@/lib/utils';

import type { Card } from '../types';

type CardMenuProps = {
  card: Card;
  onRename: () => void;
  onArchive: () => void;
  onDelete: () => void;
  // Placement of the trigger; the card positions it over its corner
  className?: string;
};

export function CardMenu({
  card,
  onRename,
  onArchive,
  onDelete,
  className,
}: CardMenuProps) {
  const [confirming, setConfirming] = useState(false);
  // Tracked here because the tooltip's data-state lands on the trigger last,
  // so the menu's own open state cannot be styled from the attribute
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const followUp = useMenuFollowUp();

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <Tooltip content="Card actions">
          <DropdownMenuTrigger asChild>
            <Button
              ref={triggerRef}
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${card.title}`}
              icon={<Ellipsis />}
              className={cn(className, open && 'opacity-100')}
            />
          </DropdownMenuTrigger>
        </Tooltip>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={followUp.onCloseAutoFocus}
        >
          <DropdownMenuItem onSelect={followUp.defer(onRename)}>
            <Pencil />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onArchive}>
            <Archive />
            Archive
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="danger"
            onSelect={followUp.defer(() => setConfirming(true))}
          >
            <Trash2 />
            Delete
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
            <AlertDialogTitle>Delete “{card.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. Archive it instead to keep it around.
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
