import type { ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { paths } from '@/app/paths';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useAcceptInvite,
  useInvitePreview,
  type InvitePreview,
} from '@/features/invites';

// DESIGN 6.7
export function Component() {
  // The route only matches with a token
  const { token } = useParams<'token'>();
  const preview = useInvitePreview(token!);

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="flex w-full max-w-90 flex-col gap-6">
        <span className="text-base font-medium text-text-muted">Kanban</span>
        {preview.isPending ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-5 w-full" />
          </div>
        ) : preview.isError ? (
          <Message
            title="Couldn't load the invite"
            text="Check your connection and try again."
          >
            <Button variant="secondary" onClick={() => void preview.refetch()}>
              Retry
            </Button>
          </Message>
        ) : !preview.data ? (
          <Message
            title="Invite not found"
            text="This invite link is invalid or has expired. Ask the board owner for a new one."
          >
            <Button variant="secondary" asChild>
              <Link to={paths.boards()}>Go to boards</Link>
            </Button>
          </Message>
        ) : preview.data.alreadyMember ? (
          <Message
            title="You're on this board"
            text={`You're already a member of “${preview.data.boardName}”.`}
          >
            <Button asChild>
              <Link to={paths.board(preview.data.boardId)}>Open board</Link>
            </Button>
          </Message>
        ) : (
          <Join token={token!} invite={preview.data} />
        )}
      </div>
    </main>
  );
}

function Join({ token, invite }: { token: string; invite: InvitePreview }) {
  const accept = useAcceptInvite();
  const navigate = useNavigate();

  const join = () =>
    accept.mutate(token, {
      onSuccess: (boardId) =>
        void navigate(paths.board(boardId), { replace: true }),
    });

  return (
    <Message
      title={`Join “${invite.boardName}”`}
      text={`${invite.invitedBy ?? 'Someone'} invited you as a ${invite.role}.`}
    >
      <Button loading={accept.isPending} onClick={join}>
        Join board
      </Button>
      <Button variant="ghost" asChild>
        <Link to={paths.boards()}>Not now</Link>
      </Button>
    </Message>
  );
}

function Message({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-md text-text-muted">{text}</p>
      </div>
      <div className="flex gap-2">{children}</div>
    </>
  );
}
