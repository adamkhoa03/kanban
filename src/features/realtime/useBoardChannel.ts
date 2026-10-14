import type { RealtimeChannel } from '@supabase/supabase-js';
import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import { paths } from '@/app/paths';
import { useProfile, useSession } from '@/features/auth';
import { boardQueries } from '@/features/boards';
import { offline, supabase } from '@/lib/supabase';
import { toast } from '@/lib/toast';

import {
  applyChanges,
  closingOf,
  queriesOf,
  type BoardChange,
} from './changes';

export type Viewer = {
  userId: string;
  name: string;
  avatarUrl: string | null;
};

type Presence = Omit<Viewer, 'userId'>;

// One render per burst, e.g. a move plus the activity it logs
const BATCH_MS = 50;

// realtime-js hands back a channel that is still leaving, so wait for it
// (StrictMode, or reopening the same board quickly)
const leaving = new Map<string, Promise<unknown>>();

function viewersOf(state: Record<string, Presence[]>, myId: string) {
  return Object.entries(state)
    .filter(([userId]) => userId !== myId)
    .map(([userId, [latest]]) => ({
      userId,
      name: latest?.name ?? 'Someone',
      avatarUrl: latest?.avatarUrl ?? null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Syncs the open board from realtime and returns who else is viewing it
export function useBoardChannel(boardId: string): Viewer[] {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useSession();
  const { data: profile } = useProfile(user.id);
  const [presence, setPresence] = useState({
    boardId,
    viewers: [] as Viewer[],
  });
  const joined = useRef<RealtimeChannel | null>(null);

  const me = useMemo<Presence>(
    () => ({
      name: profile?.displayName ?? user.email?.split('@')[0] ?? 'Someone',
      avatarUrl: profile?.avatarUrl ?? null,
    }),
    [profile, user.email],
  );

  const announce = useEffectEvent((channel: RealtimeChannel) => {
    void channel.track(me);
  });

  const leave = useEffectEvent((why: 'deleted' | 'removed') => {
    toast({
      title:
        why === 'deleted'
          ? 'This board was deleted.'
          : 'You were removed from this board.',
    });
    void Promise.resolve(navigate(paths.boards(), { replace: true })).then(() =>
      queryClient.removeQueries({
        queryKey: boardQueries.detail(boardId).queryKey,
      }),
    );
  });

  useEffect(() => {
    if (offline) return;
    const topic = `board:${boardId}`;
    const userId = user.id;
    let channel: RealtimeChannel | undefined;
    let closed = false;
    let rejoining = false;
    let pending: BoardChange[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Refetched once our own writes settle
    const held = new Map<string, QueryKey>();

    const flush = () => {
      timer = undefined;
      const changes = pending;
      pending = [];
      const why = changes
        .map((change) => closingOf(change, userId))
        .find((reason) => reason !== null);
      if (why) {
        leave(why);
        return;
      }
      // Our own write is in flight: an older echo would undo the newer
      // optimistic edit, so refetch after it settles instead
      if (queryClient.isMutating() > 0) {
        for (const change of changes) {
          for (const queryKey of queriesOf(boardId, change)) {
            held.set(JSON.stringify(queryKey), queryKey);
          }
        }
        return;
      }
      applyChanges(queryClient, boardId, changes);
    };

    const receive = ({ payload }: { payload: BoardChange }) => {
      pending.push(payload);
      timer ??= setTimeout(flush, BATCH_MS);
    };

    const stopWatching = queryClient.getMutationCache().subscribe(() => {
      if (held.size === 0 || queryClient.isMutating() > 0) return;
      for (const queryKey of held.values()) {
        void queryClient.invalidateQueries({ queryKey });
      }
      held.clear();
    });

    const open = async () => {
      await leaving.get(topic);
      await supabase.realtime.setAuth();
      if (closed) return;
      const current = supabase.channel(topic, {
        config: { private: true, presence: { key: userId } },
      });
      channel = current;
      current
        .on<BoardChange>('broadcast', { event: 'INSERT' }, receive)
        .on<BoardChange>('broadcast', { event: 'UPDATE' }, receive)
        .on<BoardChange>('broadcast', { event: 'DELETE' }, receive)
        .on('presence', { event: 'sync' }, () =>
          setPresence({
            boardId,
            viewers: viewersOf(current.presenceState<Presence>(), userId),
          }),
        )
        .subscribe((status, error) => {
          if (status === 'SUBSCRIBED') {
            joined.current = current;
            announce(current);
            // Reconnected: changes may have been missed
            if (rejoining) {
              void queryClient.invalidateQueries({
                queryKey: boardQueries.detail(boardId).queryKey,
              });
            }
            rejoining = true;
          } else if (import.meta.env.DEV && status !== 'CLOSED') {
            console.error(`Realtime ${topic}: ${status}`, error);
          }
        });
    };
    open().catch((error: unknown) => {
      if (import.meta.env.DEV) console.error(`Realtime ${topic}`, error);
    });

    return () => {
      closed = true;
      clearTimeout(timer);
      stopWatching();
      joined.current = null;
      if (channel) {
        leaving.set(
          topic,
          supabase
            .removeChannel(channel)
            .catch(() => undefined)
            .finally(() => leaving.delete(topic)),
        );
      }
    };
  }, [boardId, user.id, queryClient]);

  // The profile can load after joining
  useEffect(() => {
    void joined.current?.track(me);
  }, [me]);

  return presence.boardId === boardId ? presence.viewers : [];
}
