-- Demo board for development. The demo user has no password, so nobody can sign
-- in as it; it only owns the sample data. Fixed ids keep the data stable for tests.

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  -- GoTrue cannot scan NULL in these token columns, so they get empty strings
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000001',
  'authenticated', 'authenticated', 'demo@kanban.local', '', now(),
  '{"provider": "email", "providers": ["email"]}', '{"display_name": "Demo User"}',
  now(), now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into public.profiles (id, display_name) values
  ('00000000-0000-4000-8000-000000000001', 'Demo User')
on conflict (id) do nothing;

insert into public.workspaces (id, name, owner_id) values
  ('00000000-0000-4000-8000-000000000101', 'Demo workspace', '00000000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

-- handle_new_user gave the demo user a workspace of its own; the fixed one above
-- takes its place so the sample data keeps its ids
delete from public.workspaces
where owner_id = '00000000-0000-4000-8000-000000000001'
  and id <> '00000000-0000-4000-8000-000000000101';

insert into public.boards (id, workspace_id, name, created_by) values
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000101', 'Product launch', '00000000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

insert into public.board_members (board_id, user_id, role) values
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000001', 'owner')
on conflict do nothing;

insert into public.lists (id, board_id, title, position) values
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000201', 'To do', 'a0'),
  ('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-000000000201', 'Doing', 'a1'),
  ('00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000201', 'Done', 'a2')
on conflict (id) do nothing;

insert into public.labels (id, board_id, name, color) values
  ('00000000-0000-4000-8000-000000000401', '00000000-0000-4000-8000-000000000201', 'Bug', 'tomato'),
  ('00000000-0000-4000-8000-000000000402', '00000000-0000-4000-8000-000000000201', 'Design', 'violet')
on conflict (id) do nothing;

insert into public.cards (id, list_id, board_id, title, due_at, position, created_by) values
  ('00000000-0000-4000-8000-000000000501', '00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000201', 'Write launch checklist', null, 'a0', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000502', '00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000201', 'Fix login redirect', null, 'a1', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000503', '00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-000000000201', 'Polish drag and drop', now() + interval '1 day', 'a0', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000504', '00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000201', 'Set up CI', null, 'a0', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000505', '00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000201', 'Pick design tokens', null, 'a1', '00000000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

insert into public.card_labels (card_id, label_id) values
  ('00000000-0000-4000-8000-000000000502', '00000000-0000-4000-8000-000000000401'),
  ('00000000-0000-4000-8000-000000000503', '00000000-0000-4000-8000-000000000402'),
  ('00000000-0000-4000-8000-000000000505', '00000000-0000-4000-8000-000000000402')
on conflict do nothing;

insert into public.card_assignees (card_id, user_id) values
  ('00000000-0000-4000-8000-000000000503', '00000000-0000-4000-8000-000000000001')
on conflict do nothing;

insert into public.checklists (id, card_id, title, position) values
  ('00000000-0000-4000-8000-000000000601', '00000000-0000-4000-8000-000000000501', 'Launch prep', 'a0')
on conflict (id) do nothing;

insert into public.checklist_items (id, checklist_id, text, done, position) values
  ('00000000-0000-4000-8000-000000000611', '00000000-0000-4000-8000-000000000601', 'Write the announcement', true, 'a0'),
  ('00000000-0000-4000-8000-000000000612', '00000000-0000-4000-8000-000000000601', 'Review with design', false, 'a1'),
  ('00000000-0000-4000-8000-000000000613', '00000000-0000-4000-8000-000000000601', 'Schedule the post', false, 'a2')
on conflict (id) do nothing;

insert into public.comments (id, card_id, author_id, body, created_at) values
  ('00000000-0000-4000-8000-000000000701', '00000000-0000-4000-8000-000000000503', '00000000-0000-4000-8000-000000000001', 'Looks good, the overlay no longer tilts.', now() - interval '2 hours')
on conflict (id) do nothing;

insert into public.activities (id, board_id, card_id, actor_id, type, payload, created_at) values
  ('00000000-0000-4000-8000-000000000801', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000503', '00000000-0000-4000-8000-000000000001', 'card.created', '{"listId": "00000000-0000-4000-8000-000000000301"}', now() - interval '26 hours'),
  ('00000000-0000-4000-8000-000000000802', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000503', '00000000-0000-4000-8000-000000000001', 'card.moved', '{"fromListId": "00000000-0000-4000-8000-000000000301", "toListId": "00000000-0000-4000-8000-000000000302"}', now() - interval '3 hours')
on conflict (id) do nothing;
