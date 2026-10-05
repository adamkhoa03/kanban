import { ChevronDown, X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip } from '@/components/ui/tooltip';
import {
  describeActivity,
  useCardActivities,
  type Activity as ActivityRow,
} from '@/features/activities';
import { newComment, useComments, type Comment } from '@/features/comments';
import { relativeTime } from '@/lib/time';

import { useCardDetail } from './context';

type Entry = { key: string; at: string; authorId: string | null } & (
  | { kind: 'comment'; comment: Comment }
  | { kind: 'event'; activity: ActivityRow }
);

type Filter = 'all' | 'comments';

const byTime = (a: Entry, b: Entry) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0);

// Comments and the database's event log, in one stream; realtime joins later
export function Activity() {
  const { board, card, actions, currentUserId } = useCardDetail();
  const comments = useComments(card.id);
  const activities = useCardActivities(card.id);
  const [filter, setFilter] = useState<Filter>('all');

  const profileOf = (userId: string | null) =>
    board.members.find((member) => member.userId === userId)?.profile ?? null;
  const nameOf = (userId: string | null) =>
    profileOf(userId)?.displayName ?? 'Someone';

  const entries: Entry[] = [
    ...(comments.data ?? []).map((comment) => ({
      kind: 'comment' as const,
      key: `comment-${comment.id}`,
      at: comment.createdAt,
      authorId: comment.authorId,
      comment,
    })),
    ...(filter === 'all' ? (activities.data ?? []) : []).map((activity) => ({
      kind: 'event' as const,
      key: `event-${activity.id}`,
      at: activity.createdAt,
      authorId: activity.actorId,
      activity,
    })),
  ].sort(byTime);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-medium">Activity</h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              {filter === 'all' ? 'All activity' : 'Comments only'}
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup
              value={filter}
              onValueChange={(value) => setFilter(value as Filter)}
            >
              <DropdownMenuRadioItem value="all">
                All activity
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="comments">
                Comments only
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {comments.isPending || activities.isPending ? (
        <FeedSkeleton />
      ) : entries.length === 0 ? (
        <p className="text-text-muted">No activity yet</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {entries.map((entry) => (
            <li key={entry.key} className="group flex gap-2">
              <Avatar
                name={nameOf(entry.authorId)}
                src={profileOf(entry.authorId)?.avatarUrl}
                size={24}
                className="mt-0.5"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p>
                  <span className="font-medium">{nameOf(entry.authorId)}</span>
                  {entry.kind === 'event' && (
                    <> {describeActivity(entry.activity, board.lists)}</>
                  )}
                  <span
                    className="text-xs text-text-muted tabular-nums"
                    title={new Date(entry.at).toLocaleString('en', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  >
                    {' '}
                    · {relativeTime(entry.at)}
                  </span>
                </p>
                {entry.kind === 'comment' && (
                  <p className="whitespace-pre-wrap">{entry.comment.body}</p>
                )}
              </div>
              {entry.kind === 'comment' && entry.authorId === currentUserId && (
                <Tooltip content="Delete comment">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete comment"
                    icon={<X />}
                    className="-my-1 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                    onClick={() =>
                      actions.deleteComment({
                        commentId: entry.comment.id,
                        cardId: card.id,
                      })
                    }
                  />
                </Tooltip>
              )}
            </li>
          ))}
        </ol>
      )}

      <CommentComposer
        onSend={(body) =>
          actions.addComment(newComment(card.id, currentUserId, body))
        }
      />
    </section>
  );
}

function FeedSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy>
      {[0, 1].map((row) => (
        <div key={row} className="flex gap-2">
          <Skeleton className="size-6 rounded-full" />
          <div className="flex flex-1 flex-col gap-2 py-1">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Enter sends, Shift+Enter breaks a line
function CommentComposer({ onSend }: { onSend: (body: string) => void }) {
  const [body, setBody] = useState('');

  const send = () => {
    const next = body.trim();
    if (!next) return;
    onSend(next);
    setBody('');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <div className="relative">
      <Textarea
        aria-label="Write a comment"
        placeholder="Write a comment…"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={onKeyDown}
        className="pr-8"
      />
      <kbd
        aria-hidden
        className="pointer-events-none absolute right-2.5 bottom-1.5 font-mono text-xs text-gray-11"
      >
        ↵
      </kbd>
    </div>
  );
}
