import { Archive, Trash2 } from 'lucide-react';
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
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

import { describeDue } from '../../due';
import { useCardDetail } from './context';

type RowProps = {
  label: string;
  children: ReactNode;
};

// One property: its name in small muted type, then whatever shows its value
function Row({ label, children }: RowProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-text-muted">{label}</span>
      <div className="flex min-h-6 flex-wrap items-center gap-1">
        {children}
      </div>
    </div>
  );
}

const dueTone = {
  overdue: 'text-red-11',
  soon: 'text-amber-11',
  normal: '',
};

// The properties column on the right, and the two ways to get rid of a card
export function Sidebar() {
  const { card, meta, actions, onClose } = useCardDetail();
  const [confirming, setConfirming] = useState(false);
  const due = card.dueAt ? describeDue(card.dueAt) : null;

  return (
    <aside className="flex flex-col gap-4 bg-gray-2 p-4 text-base">
      <Row label="Assignees">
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
          <span className="text-text-muted">None</span>
        )}
      </Row>
      <Row label="Labels">
        {meta.labels.length > 0 ? (
          meta.labels.map((label) => (
            <Chip key={label.id} color={label.color}>
              {label.name}
            </Chip>
          ))
        ) : (
          <span className="text-text-muted">None</span>
        )}
      </Row>
      <Row label="Due">
        {due ? (
          <span
            title={due.full}
            className={cn('tabular-nums', dueTone[due.tone])}
          >
            {due.label}
          </span>
        ) : (
          <span className="text-text-muted">None</span>
        )}
      </Row>

      <Separator className="mt-auto" />
      <div className="flex flex-col items-start gap-1">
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
