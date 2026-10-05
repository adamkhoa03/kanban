import { Plus, SquareCheck, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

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
import { Input } from '@/components/ui/input';
import { Tooltip } from '@/components/ui/tooltip';
import {
  checklistsOfCard,
  itemsOfChecklist,
  newChecklist,
  newChecklistItem,
  type Checklist,
} from '@/features/checklists';
import { useInlineEdit } from '@/hooks/useInlineEdit';
import { cn } from '@/lib/utils';

import { AddItemForm } from './AddItemForm';
import { ChecklistItemRow } from './ChecklistItemRow';
import { useCardDetail } from './context';

// Every checklist of the card, then a way to add one more
export function Checklists() {
  const { board, card, actions } = useCardDetail();
  const checklists = checklistsOfCard(board, card.id);

  return (
    <section className="flex flex-col gap-4">
      {checklists.map((checklist) => (
        <ChecklistBlock key={checklist.id} checklist={checklist} />
      ))}
      <Button
        variant="ghost"
        size="sm"
        icon={<Plus />}
        className="self-start"
        onClick={() =>
          actions.createChecklist(
            newChecklist(card.id, checklists, 'Checklist'),
          )
        }
      >
        Add checklist
      </Button>
    </section>
  );
}

function ChecklistBlock({ checklist }: { checklist: Checklist }) {
  const { board, actions } = useCardDetail();
  const items = itemsOfChecklist(board, checklist.id);
  const done = items.filter((item) => item.done).length;
  const complete = items.length > 0 && done === items.length;
  const [confirming, setConfirming] = useState(false);
  const edit = useInlineEdit({
    value: checklist.title,
    onCommit: (title) =>
      actions.renameChecklist({ checklistId: checklist.id, title }),
  });
  const titleRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(edit.editing);

  useEffect(() => {
    if (wasEditing.current && !edit.editing) titleRef.current?.focus();
    wasEditing.current = edit.editing;
  }, [edit.editing]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <SquareCheck className="size-4 shrink-0 text-text-muted" />
        {edit.editing ? (
          <Input
            size="sm"
            aria-label="Checklist title"
            className="min-w-0 flex-1"
            {...edit.inputProps}
          />
        ) : (
          <h3 className="min-w-0 flex-1 text-base font-medium">
            <button
              ref={titleRef}
              type="button"
              className="focus-ring block max-w-full truncate rounded-sm text-left"
              onClick={edit.start}
            >
              {checklist.title}
            </button>
          </h3>
        )}
        <span
          className={cn(
            'text-xs text-text-muted tabular-nums',
            complete && 'text-grass-11',
          )}
        >
          {done}/{items.length}
        </span>
        <Tooltip content="Delete checklist">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${checklist.title}`}
            icon={<Trash2 />}
            onClick={() => setConfirming(true)}
          />
        </Tooltip>
      </div>
      {/* The bar is decorative; the count beside it carries the number */}
      <div aria-hidden className="h-1 overflow-hidden rounded-full bg-gray-5">
        <div
          className={cn(
            'h-full rounded-full bg-accent-9 transition-[width] duration-200 ease-out',
            complete && 'bg-grass-9',
          )}
          style={{
            width: `${items.length ? (done / items.length) * 100 : 0}%`,
          }}
        />
      </div>
      {items.length > 0 && (
        <ul className="flex flex-col">
          {items.map((item) => (
            <ChecklistItemRow
              key={item.id}
              item={item}
              onToggle={(isDone) =>
                actions.updateChecklistItem({ itemId: item.id, done: isDone })
              }
              onRename={(text) =>
                actions.updateChecklistItem({ itemId: item.id, text })
              }
              onDelete={() => actions.deleteChecklistItem(item.id)}
            />
          ))}
        </ul>
      )}
      <AddItemForm
        onAdd={(text) =>
          actions.addChecklistItem(newChecklistItem(checklist.id, items, text))
        }
      />

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{checklist.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              {items.length === 0
                ? 'It has no items.'
                : `Its ${items.length} ${items.length === 1 ? 'item is' : 'items are'} deleted with it.`}{' '}
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="danger"
              onClick={() => actions.deleteChecklist(checklist.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
