import { Archive, Trash2, X } from 'lucide-react';
import { useState } from 'react';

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
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tooltip } from '@/components/ui/tooltip';
import type { BoardDetail } from '@/features/boards';
import { shortDate } from '@/lib/time';

import { archivedCards } from '../selectors';
import type { Card } from '../types';

type ArchivedCardsDialogProps = {
  board: BoardDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenCard: (cardId: string) => void;
  onRestore: (cardId: string) => void;
  onDelete: (cardId: string) => void;
};

// DESIGN 6.8
export function ArchivedCardsDialog({
  board,
  open,
  onOpenChange,
  onOpenCard,
  onRestore,
  onDelete,
}: ArchivedCardsDialogProps) {
  const [deleting, setDeleting] = useState<Card | null>(null);
  const cards = archivedCards(board.cards);
  const listTitle = (listId: string) =>
    board.lists.find((list) => list.id === listId)?.title ?? 'No list';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader className="flex-row items-center justify-between">
          <DialogTitle>Archived cards</DialogTitle>
          <Tooltip content="Close" shortcut="esc">
            <DialogClose asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close"
                icon={<X />}
              />
            </DialogClose>
          </Tooltip>
        </DialogHeader>

        {cards.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-text-muted">
            <Archive className="size-6" />
            <p className="text-md">No archived cards</p>
          </div>
        ) : (
          <ul className="flex max-h-96 flex-col gap-1 overflow-y-auto">
            {cards.map((card) => (
              <li
                key={card.id}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-gray-2"
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <button
                    type="button"
                    className="focus-ring truncate rounded-sm text-left text-md"
                    onClick={() => onOpenCard(card.id)}
                  >
                    {card.title}
                  </button>
                  <span className="text-xs text-text-muted tabular-nums">
                    {listTitle(card.listId)} · Archived{' '}
                    {shortDate(card.archivedAt!)}
                  </span>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onRestore(card.id)}
                >
                  Restore
                </Button>
                <Tooltip content="Delete">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${card.title}`}
                    icon={<Trash2 />}
                    className="text-red-11 hover:text-red-11"
                    onClick={() => setDeleting(card)}
                  />
                </Tooltip>
              </li>
            ))}
          </ul>
        )}

        <AlertDialog
          open={deleting !== null}
          onOpenChange={(next) => {
            if (!next) setDeleting(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete “{deleting?.title}”?</AlertDialogTitle>
              <AlertDialogDescription>
                This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="danger"
                onClick={() => deleting && onDelete(deleting.id)}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}
