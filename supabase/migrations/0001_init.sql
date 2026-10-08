-- Initial schema. Row level security is on for every table but no policy exists
-- yet, so nothing is reachable through the API until 0004_rls.sql adds them.

create type public.board_role as enum ('owner', 'member', 'viewer');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_url text
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users (id) on delete cascade
);

create table public.boards (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  bg text,
  -- set null keeps shared boards alive when their creator's account is removed
  created_by uuid references auth.users (id) on delete set null
);

create table public.board_members (
  board_id uuid not null references public.boards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.board_role not null default 'member',
  primary key (board_id, user_id)
);

-- Fractional index keys must compare byte by byte, hence collate "C"
create table public.lists (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  title text not null,
  position text collate "C" not null,
  unique (id, board_id)
);

-- board_id is denormalized for realtime filters and for embedding cards under a
-- board; the composite key keeps it equal to the board of the card's list
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null,
  board_id uuid not null references public.boards (id) on delete cascade,
  title text not null,
  description text,
  due_at timestamptz,
  position text collate "C" not null,
  created_by uuid references auth.users (id) on delete set null,
  archived_at timestamptz,
  foreign key (list_id, board_id) references public.lists (id, board_id) on delete cascade
);

create table public.labels (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  name text not null,
  color text not null check (
    color in ('tomato', 'orange', 'amber', 'grass', 'teal', 'blue', 'violet', 'pink')
  )
);

create table public.card_labels (
  card_id uuid not null references public.cards (id) on delete cascade,
  label_id uuid not null references public.labels (id) on delete cascade,
  primary key (card_id, label_id)
);

create table public.card_assignees (
  card_id uuid not null references public.cards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (card_id, user_id)
);

create table public.checklists (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.cards (id) on delete cascade,
  title text not null,
  position text collate "C" not null
);

create table public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  checklist_id uuid not null references public.checklists (id) on delete cascade,
  text text not null,
  done boolean not null default false,
  position text collate "C" not null
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.cards (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.cards (id) on delete cascade,
  path text not null,
  name text not null,
  size bigint not null,
  mime text not null
);

-- card_id is set null on delete so the board feed keeps the history of removed cards
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  card_id uuid references public.cards (id) on delete set null,
  actor_id uuid references auth.users (id) on delete set null,
  type text not null,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index boards_workspace_id_idx on public.boards (workspace_id);
create index board_members_user_id_idx on public.board_members (user_id);
create index lists_board_id_position_idx on public.lists (board_id, position);
create index cards_board_id_idx on public.cards (board_id);
create index cards_list_id_position_idx on public.cards (list_id, position);
create index labels_board_id_idx on public.labels (board_id);
create index card_labels_label_id_idx on public.card_labels (label_id);
create index card_assignees_user_id_idx on public.card_assignees (user_id);
create index checklists_card_id_idx on public.checklists (card_id);
create index checklist_items_checklist_id_idx on public.checklist_items (checklist_id);
create index comments_card_id_created_at_idx on public.comments (card_id, created_at);
create index attachments_card_id_idx on public.attachments (card_id);
create index activities_board_id_created_at_idx on public.activities (board_id, created_at desc);
create index activities_card_id_idx on public.activities (card_id);

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.boards enable row level security;
alter table public.board_members enable row level security;
alter table public.lists enable row level security;
alter table public.cards enable row level security;
alter table public.labels enable row level security;
alter table public.card_labels enable row level security;
alter table public.card_assignees enable row level security;
alter table public.checklists enable row level security;
alter table public.checklist_items enable row level security;
alter table public.comments enable row level security;
alter table public.attachments enable row level security;
alter table public.activities enable row level security;
