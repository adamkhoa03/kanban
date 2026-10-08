-- Row level security: which rows a signed-in user may read and write through
-- the API. Everything hangs off board_members: every member of a board reads
-- all of it, owners and members change it, viewers only read. A workspace is
-- seen by its owner alone, a profile by its user and whoever shares a board
-- with them, and activities stay read only because the 0003 trigger writes
-- them. Anonymous requests get no policy at all, so they see nothing.
--
-- The membership checks are security definer functions in a schema the API
-- does not expose. They read board_members past its own policies (a policy
-- that queried the table it guards would recurse into itself), and nobody can
-- call them as RPC.

create schema private;

-- Membership

create function private.is_board_member(target_board_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.board_members
    where board_id = target_board_id and user_id = auth.uid()
  );
$$;

-- Owners and members change a board; viewers only read it
create function private.can_edit_board(target_board_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.board_members
    where board_id = target_board_id
      and user_id = auth.uid()
      and role in ('owner', 'member')
  );
$$;

create function private.is_board_owner(target_board_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.board_members
    where board_id = target_board_id
      and user_id = auth.uid()
      and role = 'owner'
  );
$$;

-- The creator of a board nobody belongs to yet. boardsApi.create writes that
-- first membership row itself, right after the board.
create function private.can_claim_board(target_board_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.boards
    where id = target_board_id and created_by = auth.uid()
  )
  and not exists (
    select 1 from public.board_members where board_id = target_board_id
  );
$$;

create function private.shares_board_with(other_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.board_members mine
    join public.board_members theirs on theirs.board_id = mine.board_id
    where mine.user_id = auth.uid() and theirs.user_id = other_user_id
  );
$$;

-- The board of a row that only points at a card or a checklist

create function private.card_board_id(target_card_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select board_id from public.cards where id = target_card_id;
$$;

create function private.checklist_board_id(target_checklist_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select cards.board_id
  from public.checklists
  join public.cards on cards.id = checklists.card_id
  where checklists.id = target_checklist_id;
$$;

-- Policies run as the caller, so signed-in users need to reach these functions
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public;
grant execute on all functions in schema private to authenticated;

-- profiles: the handle_new_user trigger writes them

create policy "Users read themselves and their board mates"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or private.shares_board_with(id));

create policy "Users update their own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- workspaces: one per account in v1 and seen by its owner alone, so
-- workspacesApi.current() never picks up someone else's

create policy "Owners read their workspaces"
on public.workspaces for select to authenticated
using (owner_id = (select auth.uid()));

create policy "Users create their own workspaces"
on public.workspaces for insert to authenticated
with check (owner_id = (select auth.uid()));

create policy "Owners rename their workspaces"
on public.workspaces for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Owners delete their workspaces"
on public.workspaces for delete to authenticated
using (owner_id = (select auth.uid()));

-- boards

create policy "Members read boards"
on public.boards for select to authenticated
using (private.is_board_member(id));

create policy "Workspace owners create boards"
on public.boards for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.workspaces
    where workspaces.id = boards.workspace_id
      and workspaces.owner_id = (select auth.uid())
  )
);

create policy "Editors rename boards"
on public.boards for update to authenticated
using (private.can_edit_board(id))
with check (private.can_edit_board(id));

create policy "Owners delete boards"
on public.boards for delete to authenticated
using (private.is_board_owner(id));

-- board_members: invites will add members through a security definer RPC

create policy "Members read the member list"
on public.board_members for select to authenticated
using (private.is_board_member(board_id));

create policy "Creators claim their board and owners add members"
on public.board_members for insert to authenticated
with check (
  (
    user_id = (select auth.uid())
    and role = 'owner'
    and private.can_claim_board(board_id)
  )
  or private.is_board_owner(board_id)
);

create policy "Owners change roles"
on public.board_members for update to authenticated
using (private.is_board_owner(board_id))
with check (private.is_board_owner(board_id));

create policy "Owners remove members and anyone leaves"
on public.board_members for delete to authenticated
using (private.is_board_owner(board_id) or user_id = (select auth.uid()));

-- lists

create policy "Members read lists"
on public.lists for select to authenticated
using (private.is_board_member(board_id));

create policy "Editors add lists"
on public.lists for insert to authenticated
with check (private.can_edit_board(board_id));

create policy "Editors change lists"
on public.lists for update to authenticated
using (private.can_edit_board(board_id))
with check (private.can_edit_board(board_id));

create policy "Editors delete lists"
on public.lists for delete to authenticated
using (private.can_edit_board(board_id));

-- cards

create policy "Members read cards"
on public.cards for select to authenticated
using (private.is_board_member(board_id));

create policy "Editors add cards"
on public.cards for insert to authenticated
with check (private.can_edit_board(board_id));

create policy "Editors change cards"
on public.cards for update to authenticated
using (private.can_edit_board(board_id))
with check (private.can_edit_board(board_id));

create policy "Editors delete cards"
on public.cards for delete to authenticated
using (private.can_edit_board(board_id));

-- labels

create policy "Members read labels"
on public.labels for select to authenticated
using (private.is_board_member(board_id));

create policy "Editors add labels"
on public.labels for insert to authenticated
with check (private.can_edit_board(board_id));

create policy "Editors change labels"
on public.labels for update to authenticated
using (private.can_edit_board(board_id))
with check (private.can_edit_board(board_id));

create policy "Editors delete labels"
on public.labels for delete to authenticated
using (private.can_edit_board(board_id));

-- card_labels

create policy "Members read card labels"
on public.card_labels for select to authenticated
using (private.is_board_member(private.card_board_id(card_id)));

create policy "Editors attach labels"
on public.card_labels for insert to authenticated
with check (private.can_edit_board(private.card_board_id(card_id)));

create policy "Editors detach labels"
on public.card_labels for delete to authenticated
using (private.can_edit_board(private.card_board_id(card_id)));

-- card_assignees

create policy "Members read assignees"
on public.card_assignees for select to authenticated
using (private.is_board_member(private.card_board_id(card_id)));

create policy "Editors assign cards"
on public.card_assignees for insert to authenticated
with check (private.can_edit_board(private.card_board_id(card_id)));

create policy "Editors unassign cards"
on public.card_assignees for delete to authenticated
using (private.can_edit_board(private.card_board_id(card_id)));

-- checklists

create policy "Members read checklists"
on public.checklists for select to authenticated
using (private.is_board_member(private.card_board_id(card_id)));

create policy "Editors add checklists"
on public.checklists for insert to authenticated
with check (private.can_edit_board(private.card_board_id(card_id)));

create policy "Editors change checklists"
on public.checklists for update to authenticated
using (private.can_edit_board(private.card_board_id(card_id)))
with check (private.can_edit_board(private.card_board_id(card_id)));

create policy "Editors delete checklists"
on public.checklists for delete to authenticated
using (private.can_edit_board(private.card_board_id(card_id)));

-- checklist_items

create policy "Members read checklist items"
on public.checklist_items for select to authenticated
using (private.is_board_member(private.checklist_board_id(checklist_id)));

create policy "Editors add checklist items"
on public.checklist_items for insert to authenticated
with check (private.can_edit_board(private.checklist_board_id(checklist_id)));

create policy "Editors change checklist items"
on public.checklist_items for update to authenticated
using (private.can_edit_board(private.checklist_board_id(checklist_id)))
with check (private.can_edit_board(private.checklist_board_id(checklist_id)));

create policy "Editors delete checklist items"
on public.checklist_items for delete to authenticated
using (private.can_edit_board(private.checklist_board_id(checklist_id)));

-- comments: written under the author's own name, deleted only by the author

create policy "Members read comments"
on public.comments for select to authenticated
using (private.is_board_member(private.card_board_id(card_id)));

create policy "Editors comment as themselves"
on public.comments for insert to authenticated
with check (
  author_id = (select auth.uid())
  and private.can_edit_board(private.card_board_id(card_id))
);

create policy "Authors delete their own comments"
on public.comments for delete to authenticated
using (
  author_id = (select auth.uid())
  and private.is_board_member(private.card_board_id(card_id))
);

-- attachments: the rows only; the files will get Storage policies of their own

create policy "Members read attachments"
on public.attachments for select to authenticated
using (private.is_board_member(private.card_board_id(card_id)));

create policy "Editors add attachments"
on public.attachments for insert to authenticated
with check (private.can_edit_board(private.card_board_id(card_id)));

create policy "Editors delete attachments"
on public.attachments for delete to authenticated
using (private.can_edit_board(private.card_board_id(card_id)));

-- activities: read only, the log_card_activity trigger writes them

create policy "Members read activities"
on public.activities for select to authenticated
using (private.is_board_member(board_id));

-- Table privileges for signed-in users. Supabase grants them by default while
-- new tables are exposed to the API automatically; spelled out so the policies
-- above still take effect on a project that turned that off.
grant select, insert, update, delete on
  public.workspaces,
  public.boards,
  public.board_members,
  public.lists,
  public.cards,
  public.labels,
  public.card_labels,
  public.card_assignees,
  public.checklists,
  public.checklist_items,
  public.comments,
  public.attachments
to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.activities to authenticated;
