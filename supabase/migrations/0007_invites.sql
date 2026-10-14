-- Invite links. The id is the token in the link; anyone signed in who opens
-- it before it expires joins the board with its role.

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  role public.board_role not null default 'member' check (role <> 'owner'),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);

create index invites_board_id_idx on public.invites (board_id);

alter table public.invites enable row level security;

create policy "Owners read their invites"
on public.invites for select to authenticated
using (private.is_board_owner(board_id));

create policy "Owners create invites"
on public.invites for insert to authenticated
with check (
  private.is_board_owner(board_id)
  and created_by = (select auth.uid())
);

create policy "Owners revoke invites"
on public.invites for delete to authenticated
using (private.is_board_owner(board_id));

grant select, insert, delete on public.invites to authenticated;

-- For the invite page. The invitee isn't a member yet, so this reads past RLS,
-- and only for a link that is still valid.
create function public.invite_preview(invite_id uuid)
returns table (
  board_id uuid,
  board_name text,
  role public.board_role,
  invited_by text,
  expires_at timestamptz,
  already_member boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    boards.id,
    boards.name,
    invites.role,
    profiles.display_name,
    invites.expires_at,
    private.is_board_member(boards.id)
  from public.invites
  join public.boards on boards.id = invites.board_id
  left join public.profiles on profiles.id = invites.created_by
  where invites.id = invite_id and invites.expires_at > now();
$$;

-- Someone already on the board keeps their role
create function public.accept_invite(invite_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  target_board uuid;
  invited_role public.board_role;
begin
  select invites.board_id, invites.role
  into target_board, invited_role
  from public.invites
  where invites.id = invite_id and invites.expires_at > now();

  if target_board is null then
    raise exception 'invite not found or expired' using errcode = 'P0002';
  end if;

  insert into public.board_members (board_id, user_id, role)
  values (target_board, auth.uid(), invited_role)
  on conflict (board_id, user_id) do nothing;

  return target_board;
end;
$$;

revoke all on function public.invite_preview(uuid) from public, anon;
revoke all on function public.accept_invite(uuid) from public, anon;
grant execute on function public.invite_preview(uuid) to authenticated;
grant execute on function public.accept_invite(uuid) to authenticated;
