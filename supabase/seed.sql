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
