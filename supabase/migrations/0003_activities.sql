-- The activity feed is written by the database, never by the app, so it
-- cannot drift when several people change a card at once (ARCHITECTURE
-- section 3). One row per thing worth telling about a card.

create or replace function public.log_card_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.activities (board_id, card_id, actor_id, type, payload)
    values (new.board_id, new.id, auth.uid(), 'card.created',
            jsonb_build_object('listId', new.list_id));
    return new;
  end if;

  if new.list_id is distinct from old.list_id then
    insert into public.activities (board_id, card_id, actor_id, type, payload)
    values (new.board_id, new.id, auth.uid(), 'card.moved',
            jsonb_build_object('fromListId', old.list_id, 'toListId', new.list_id));
  end if;

  if new.archived_at is distinct from old.archived_at then
    insert into public.activities (board_id, card_id, actor_id, type, payload)
    values (new.board_id, new.id, auth.uid(),
            case when new.archived_at is null then 'card.restored' else 'card.archived' end,
            '{}'::jsonb);
  end if;

  if new.title is distinct from old.title then
    insert into public.activities (board_id, card_id, actor_id, type, payload)
    values (new.board_id, new.id, auth.uid(), 'card.renamed',
            jsonb_build_object('title', new.title));
  end if;

  return new;
end;
$$;

create trigger on_card_activity
  after insert or update on public.cards
  for each row execute function public.log_card_activity();
