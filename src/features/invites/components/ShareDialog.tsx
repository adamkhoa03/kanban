import { ChevronDown, Copy, Trash2, UserMinus, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { paths } from '@/app/paths';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tooltip } from '@/components/ui/tooltip';
import { useSession } from '@/features/auth';
import type { BoardDetail } from '@/features/boards';
import {
  roleLabels,
  useLeaveBoard,
  useRemoveMember,
  type BoardMember,
  type BoardRole,
} from '@/features/members';
import { shortDate } from '@/lib/time';
import { toast } from '@/lib/toast';

import { useCreateInvite } from '../hooks/useCreateInvite';
import { useInvites } from '../hooks/useInvites';
import { useRevokeInvite } from '../hooks/useRevokeInvite';
import { newInvite } from '../reducers';
import type { Invite } from '../types';

type ShareDialogProps = {
  board: BoardDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// DESIGN 6.6
export function ShareDialog({ board, open, onOpenChange }: ShareDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader className="flex-row items-center justify-between">
          <DialogTitle>Share board</DialogTitle>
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
        <ShareBody board={board} />
      </DialogContent>
    </Dialog>
  );
}

function ShareBody({ board }: { board: BoardDetail }) {
  const { user } = useSession();
  const isOwner =
    board.members.find((member) => member.userId === user.id)?.role === 'owner';

  return (
    <div className="flex flex-col gap-4">
      {isOwner && (
        <>
          <InviteLinks boardId={board.id} userId={user.id} />
          <Separator />
        </>
      )}
      <Members board={board} userId={user.id} isOwner={isOwner} />
    </div>
  );
}

type InviteRole = Exclude<BoardRole, 'owner'>;

function InviteLinks({ boardId, userId }: { boardId: string; userId: string }) {
  const [role, setRole] = useState<InviteRole>('member');
  const invites = useInvites(boardId);
  const create = useCreateInvite(boardId);
  const revoke = useRevokeInvite(boardId);

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">Invite with a link</h3>
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              size="sm"
              aria-label={`Role: ${roleLabels[role]}`}
            >
              {roleLabels[role]}
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuRadioGroup
              value={role}
              onValueChange={(value) => setRole(value as InviteRole)}
            >
              <DropdownMenuRadioItem value="member">
                Member
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="viewer">
                Viewer
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          size="sm"
          onClick={() => create.mutate(newInvite(boardId, role, userId))}
        >
          Create link
        </Button>
      </div>
      {invites.data?.map((invite) => (
        <InviteRow
          key={invite.id}
          invite={invite}
          onRevoke={() => revoke.mutate(invite.id)}
        />
      ))}
    </section>
  );
}

function InviteRow({
  invite,
  onRevoke,
}: {
  invite: Invite;
  onRevoke: () => void;
}) {
  const url = `${window.location.origin}${paths.invite(invite.id)}`;
  const role = roleLabels[invite.role];

  const copy = () =>
    navigator.clipboard.writeText(url).then(
      () => toast({ title: 'Link copied' }),
      () => toast({ variant: 'error', title: "Couldn't copy the link." }),
    );

  return (
    <div className="flex items-start gap-2">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Input
          size="sm"
          readOnly
          value={url}
          aria-label={`${role} invite link`}
          onFocus={(event) => event.currentTarget.select()}
        />
        <span className="text-xs text-text-muted tabular-nums">
          {role} · Expires {shortDate(invite.expiresAt)}
        </span>
      </div>
      <Button variant="secondary" size="sm" icon={<Copy />} onClick={copy}>
        Copy
      </Button>
      <Tooltip content="Revoke link">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Revoke link"
          icon={<Trash2 />}
          onClick={onRevoke}
        />
      </Tooltip>
    </div>
  );
}

const roleOrder: Record<BoardRole, number> = { owner: 0, member: 1, viewer: 2 };

const nameOf = (member: BoardMember) => member.profile?.displayName ?? 'Member';

function Members({
  board,
  userId,
  isOwner,
}: {
  board: BoardDetail;
  userId: string;
  isOwner: boolean;
}) {
  const remove = useRemoveMember(board.id);
  const leave = useLeaveBoard();
  const navigate = useNavigate();
  const members = [...board.members].sort(
    (a, b) =>
      roleOrder[a.role] - roleOrder[b.role] ||
      nameOf(a).localeCompare(nameOf(b)),
  );

  // Off the page first, so the board doesn't refetch after we lose access
  const leaveBoard = () => {
    void navigate(paths.boards(), { replace: true });
    leave.mutate({ boardId: board.id, userId });
  };

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium tabular-nums">
        Members ({members.length})
      </h3>
      <ul className="flex flex-col gap-1">
        {members.map((member) => {
          const name = nameOf(member);
          const isMe = member.userId === userId;
          return (
            <li key={member.userId} className="flex h-8 items-center gap-2">
              <Avatar name={name} src={member.profile?.avatarUrl} size={24} />
              <span className="min-w-0 flex-1 truncate text-md">
                {name}
                {isMe && <span className="text-text-muted"> (you)</span>}
              </span>
              <span className="text-sm text-text-muted">
                {roleLabels[member.role]}
              </span>
              {isOwner && !isMe && member.role !== 'owner' && (
                <Tooltip content="Remove from board">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${name} from board`}
                    icon={<UserMinus />}
                    onClick={() =>
                      remove.mutate({
                        boardId: board.id,
                        userId: member.userId,
                      })
                    }
                  />
                </Tooltip>
              )}
            </li>
          );
        })}
      </ul>
      {!isOwner && (
        <Button
          variant="ghost"
          size="sm"
          className="self-start text-red-11 hover:text-red-11"
          onClick={leaveBoard}
        >
          Leave board
        </Button>
      )}
    </section>
  );
}
