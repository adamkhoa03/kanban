-- Realtime per board: triggers broadcast row changes to the private channel
-- `board:<id>`, which only members can join. Not postgres_changes: it sends
-- deletes past RLS and can't filter tables that have no board_id.

-- 'board:<uuid>' -> uuid, anything else -> null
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

  -- Skip rows removed by a cascade; the parent's delete covers them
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
    -- Best effort: never fail the write over realtime
    raise warning 'broadcast of % on % to board % failed: %',
      tg_op, tg_table_name, target_board, sqlerrm;
  end;
  return null;
end;
$$;

revoke all on function private.board_id_of_topic(text) from public;
revoke all on function private.broadcast_board_change() from public;
grant execute on function private.board_id_of_topic(text) to authenticated;

-- No one listens to a board before it exists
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

-- Only ever inserted, by log_card_activity
create trigger broadcast_board_change
after insert on public.activities
for each row execute function private.broadcast_board_change();

create policy "Board members receive their board channel"
on realtime.messages for select to authenticated
using (private.is_board_member(private.board_id_of_topic(realtime.topic())));

-- Clients may only send presence; changes come from the database alone
create policy "Board members share presence on their board channel"
on realtime.messages for insert to authenticated
with check (
  realtime.messages.extension = 'presence'
  and private.is_board_member(private.board_id_of_topic(realtime.topic()))
);
