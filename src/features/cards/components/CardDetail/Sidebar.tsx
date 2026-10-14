import { Archive, ArchiveRestore, Plus, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';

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
import { AvatarGroup } from '@/components/ui/avatar-group';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { newLabel } from '@/features/labels';
import { cn } from '@/lib/utils';

import { describeDue } from '../../due';
import { AssigneePicker } from './AssigneePicker';
import { useCardDetail } from './context';
import { DuePicker } from './DuePicker';
import { LabelPicker } from './LabelPicker';

type PropertyRowProps = {
  label: string;
  // What the popover holds
  picker: ReactNode;
  children: ReactNode;
};

// One property: its name in small muted type, then its value, which opens
// the picker on click; an empty value shows a plus
function PropertyRow({ label, picker, children }: PropertyRowProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-text-muted">{label}</span>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={`Change ${label.toLowerCase()}`}
            className="focus-ring -mx-1 flex min-h-7 flex-wrap items-center gap-1 rounded-md px-1 py-0.5 text-left transition-colors duration-120 ease-out hover:bg-gray-3"
          >
            {children}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start">{picker}</PopoverContent>
      </Popover>
    </div>
  );
}

const dueTone = {
  overdue: 'text-red-11',
  soon: 'text-amber-11',
  normal: '',
};

const empty = <Plus className="size-4 text-text-muted" />;

// The properties column on the right, and the two ways to get rid of a card
export function Sidebar() {
  const { board, card, meta, actions, onClose } = useCardDetail();
  const [confirming, setConfirming] = useState(false);
  const due = card.dueAt ? describeDue(card.dueAt) : null;
  const labelIds = new Set(meta.labels.map((label) => label.id));
  const assigneeIds = new Set(meta.assignees.map((profile) => profile.id));

  return (
    <aside className="flex flex-col gap-4 bg-gray-2 p-4 text-base">
      <PropertyRow
        label="Assignees"
        picker={
          <AssigneePicker
            members={board.members}
            selectedIds={assigneeIds}
            onToggle={(member, on) =>
              (on ? actions.assignCard : actions.unassignCard)({
                cardId: card.id,
                userId: member.userId,
              })
            }
          />
        }
      >
        {meta.assignees.length > 0 ? (
          <AvatarGroup
            size={24}
            people={meta.assignees.map((profile) => ({
              id: profile.id,
              name: profile.displayName,
              src: profile.avatarUrl,
            }))}
          />
        ) : (
          empty
        )}
      </PropertyRow>
      <PropertyRow
        label="Labels"
        picker={
          <LabelPicker
            labels={board.labels}
            selectedIds={labelIds}
            onToggle={(label, on) =>
              (on ? actions.attachLabel : actions.detachLabel)({
                cardId: card.id,
                labelId: label.id,
              })
            }
            onCreate={(name, color) =>
              actions.createLabel(newLabel(board.id, name, color), card.id)
            }
          />
        }
      >
        {meta.labels.length > 0
          ? meta.labels.map((label) => (
              <Chip key={label.id} color={label.color}>
                {label.name}
              </Chip>
            ))
          : empty}
      </PropertyRow>
      <PropertyRow
        label="Due"
        picker={
          <DuePicker
            value={card.dueAt}
            onChange={(dueAt) => actions.updateCard({ cardId: card.id, dueAt })}
          />
        }
      >
        {due ? (
          <span
            title={due.full}
            className={cn('tabular-nums', dueTone[due.tone])}
          >
            {due.label}
          </span>
        ) : (
          empty
        )}
      </PropertyRow>

      <Separator className="mt-auto" />
      <div className="flex flex-col items-start gap-1">
        {card.archivedAt ? (
          <Button
            variant="ghost"
            size="sm"
            icon={<ArchiveRestore />}
            onClick={() => actions.restoreCard(card.id)}
          >
            Restore
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            icon={<Archive />}
            onClick={() => {
              actions.archiveCard(card.id);
              onClose();
            }}
          >
            Archive
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          icon={<Trash2 />}
          className="text-red-11 hover:text-red-11"
          onClick={() => setConfirming(true)}
        >
          Delete
        </Button>
      </div>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{card.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. Archive it instead to keep it around.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="danger"
              onClick={() => {
                actions.deleteCard(card.id);
                onClose();
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
