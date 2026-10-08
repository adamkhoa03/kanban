-- Every account gets a workspace of its own, written by the same trigger that
-- writes its profile. workspacesApi.current() expects one and every board
-- belongs to one, so without it a new account cannot even open its boards.
-- Accounts made before this migration get theirs at the end of the file.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_name text := coalesce(
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    split_part(new.email, '@', 1)
  );
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    user_name,
    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do nothing;

  insert into public.workspaces (name, owner_id)
  values (user_name || '''s workspace', new.id);

  return new;
end;
$$;

insert into public.workspaces (name, owner_id)
select
  coalesce(profiles.display_name, split_part(users.email, '@', 1)) || '''s workspace',
  users.id
from auth.users
left join public.profiles on profiles.id = users.id
where not exists (
  select 1 from public.workspaces where workspaces.owner_id = users.id
);
