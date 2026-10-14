-- Realtime for an open board. The database broadcasts every change to a
-- board's rows on that board's private channel, `board:<id>`, and only its
-- members may join the channel, to receive those changes and to share who is
-- looking at the board (presence).
--
-- Broadcast rather than postgres_changes: postgres_changes sends deletes past
-- row level security and past any filter, so every signed-in user would get
-- the keys of every deleted row, and the tables under a card have no board_id
-- to filter on.

-- The board a realtime topic names, or null for any other topic
create function private.board_id_of_topic(topic text)
returns uuid
language sql
immutable
as $$
  select case
    when topic ~ '^board:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then substring(topic from 7)::uuid
  end;
$$;

-- Sends one changed row to the channel of the board it belongs to
create function private.broadcast_board_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  changed jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
  target_board uuid;
begin
  target_board := case
    when tg_table_name = 'boards' then (changed ->> 'id')::uuid
    when tg_table_name = 'checklist_items'
      then private.checklist_board_id((changed ->> 'checklist_id')::uuid)
    when tg_table_name in ('card_labels', 'card_assignees', 'checklists', 'comments')
      then private.card_board_id((changed ->> 'card_id')::uuid)
    else (changed ->> 'board_id')::uuid
  end;

  -- Rows a cascade removes go unannounced: the deleted board, list, card or
  -- checklist above them already tells every client to drop them
  if target_board is null then
    return null;
  end if;
  if tg_op = 'DELETE' and tg_table_name <> 'boards' and (
    not exists (select 1 from public.boards where id = target_board)
    or (
      tg_table_name = 'cards'
      and not exists (
        select 1 from public.lists where id = (changed ->> 'list_id')::uuid
      )
    )
  ) then
    return null;
  end if;

  begin
    perform realtime.broadcast_changes(
      'board:' || target_board,
      tg_op,
      tg_op,
      tg_table_name,
      tg_table_schema,
      new,
      old
    );
  exception when others then
    -- Realtime is best effort: a broadcast that fails must never undo the write
    raise warning 'broadcast of % on % to board % failed: %',
      tg_op, tg_table_name, target_board, sqlerrm;
  end;
  return null;
end;
$$;

revoke all on function private.board_id_of_topic(text) from public;
revoke all on function private.broadcast_board_change() from public;
grant execute on function private.board_id_of_topic(text) to authenticated;

-- A new board has nobody listening yet, so boards only announce updates and deletes
create trigger broadcast_board_change
after update or delete on public.boards
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.board_members
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.lists
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.cards
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.labels
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.card_labels
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.card_assignees
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.checklists
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.checklist_items
for each row execute function private.broadcast_board_change();

create trigger broadcast_board_change
after insert or update or delete on public.comments
for each row execute function private.broadcast_board_change();

-- Activities are only ever written, by the log_card_activity trigger
create trigger broadcast_board_change
after insert on public.activities
for each row execute function private.broadcast_board_change();

-- Who may use a board's channel. Members receive what the database broadcasts
-- there and the presence of the others.
create policy "Board members receive their board channel"
on realtime.messages for select to authenticated
using (private.is_board_member(private.board_id_of_topic(realtime.topic())));

-- Members may only announce their own presence: nobody but the database
-- broadcasts on a board channel, so a client cannot fake a change
create policy "Board members share presence on their board channel"
on realtime.messages for insert to authenticated
with check (
  realtime.messages.extension = 'presence'
  and private.is_board_member(private.board_id_of_topic(realtime.topic()))
);
