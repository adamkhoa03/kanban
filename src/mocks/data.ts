import type { User } from '@supabase/supabase-js';
import { generateNKeysBetween } from 'fractional-indexing';

import type { Database, Tables } from '@/types/database.types';

// In-memory copy of supabase/seed.sql for offline development and tests.
// Same ids as the seed so either backend shows the same board. The stress
// board is mock only: a thousand cards to see the virtualised column and
// the filters under load, more than the SQL seed should carry.

export type TableName = keyof Database['public']['Tables'];
type Db = { [K in TableName]: Tables<K>[] };

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const DEMO_USER_ID = id(1);
const WORKSPACE_ID = id(101);
const BOARD_ID = id(201);
const LIST_TODO = id(301);
const LIST_DOING = id(302);
const LIST_DONE = id(303);
const LABEL_BUG = id(401);
const LABEL_DESIGN = id(402);
const CHECKLIST_LAUNCH = id(601);
const STRESS_BOARD_ID = id(202);
const LIST_BACKLOG = id(311);
const LIST_SHIPPED = id(312);
const LABEL_STRESS_BUG = id(411);
const LABEL_STRESS_FEATURE = id(412);
const STRESS_CARD_COUNT = 1000;

// Cycled through so the cards vary in height, as a real backlog would
const STRESS_TITLES = [
  'Review pull request',
  'Update the onboarding copy for the new pricing page and check it with design before Friday',
  'Fix flaky test',
  'Write release notes',
  'Migrate avatar uploads to the new bucket',
  'Investigate the slow board load reported by support, profile the query and add the missing index',
  'Tidy the settings page',
  'Rotate API keys',
];

const createdAt = '2026-01-01T00:00:00.000Z';

export const DEMO_USER: User = {
  id: DEMO_USER_ID,
  aud: 'authenticated',
  role: 'authenticated',
  email: 'demo@kanban.local',
  email_confirmed_at: createdAt,
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: { display_name: 'Demo User' },
  identities: [],
  created_at: createdAt,
  updated_at: createdAt,
  is_anonymous: false,
};

export const DEMO_LOGIN = { email: 'demo@kanban.local', password: 'demo' };

const DAY = 24 * 60 * 60 * 1000;

// Every tenth card has a due date, spread from three days ago to ten ahead
function stressDue(n: number) {
  if (n % 10 !== 0) return null;
  return new Date(Date.now() + ((n / 10) % 14) * DAY - 3 * DAY).toISOString();
}

function stressCards(): Tables<'cards'>[] {
  const keys = generateNKeysBetween(null, null, STRESS_CARD_COUNT);
  return keys.map((position, index) => {
    const n = index + 1;
    return {
      id: id(10_000 + n),
      list_id: n % 100 === 0 ? LIST_SHIPPED : LIST_BACKLOG,
      board_id: STRESS_BOARD_ID,
      title: `Task ${n}: ${STRESS_TITLES[n % STRESS_TITLES.length]}`,
      description: null,
      due_at: stressDue(n),
      position,
      created_by: DEMO_USER_ID,
      archived_at: null,
    };
  });
}

function seed(): Db {
  const card = (
    n: number,
    listId: string,
    title: string,
    position: string,
    dueAt: string | null = null,
  ): Tables<'cards'> => ({
    id: id(n),
    list_id: listId,
    board_id: BOARD_ID,
    title,
    description: null,
    due_at: dueAt,
    position,
    created_by: DEMO_USER_ID,
    archived_at: null,
  });
  const tomorrow = new Date(Date.now() + DAY).toISOString();
  const hoursAgo = (hours: number) =>
    new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  const stress = stressCards();

  return {
    profiles: [
      { id: DEMO_USER_ID, display_name: 'Demo User', avatar_url: null },
    ],
    workspaces: [
      { id: WORKSPACE_ID, name: 'Demo workspace', owner_id: DEMO_USER_ID },
    ],
    boards: [
      {
        id: BOARD_ID,
        workspace_id: WORKSPACE_ID,
        name: 'Product launch',
        bg: null,
        created_by: DEMO_USER_ID,
      },
      {
        id: STRESS_BOARD_ID,
        workspace_id: WORKSPACE_ID,
        name: 'Backlog of a thousand',
        bg: 'teal',
        created_by: DEMO_USER_ID,
      },
    ],
    board_members: [
      { board_id: BOARD_ID, user_id: DEMO_USER_ID, role: 'owner' },
      { board_id: STRESS_BOARD_ID, user_id: DEMO_USER_ID, role: 'owner' },
    ],
    lists: [
      { id: LIST_TODO, board_id: BOARD_ID, title: 'To do', position: 'a0' },
      { id: LIST_DOING, board_id: BOARD_ID, title: 'Doing', position: 'a1' },
      { id: LIST_DONE, board_id: BOARD_ID, title: 'Done', position: 'a2' },
      {
        id: LIST_BACKLOG,
        board_id: STRESS_BOARD_ID,
        title: 'Backlog',
        position: 'a0',
      },
      {
        id: LIST_SHIPPED,
        board_id: STRESS_BOARD_ID,
        title: 'Shipped',
        position: 'a1',
      },
    ],
    labels: [
      { id: LABEL_BUG, board_id: BOARD_ID, name: 'Bug', color: 'tomato' },
      { id: LABEL_DESIGN, board_id: BOARD_ID, name: 'Design', color: 'violet' },
      {
        id: LABEL_STRESS_BUG,
        board_id: STRESS_BOARD_ID,
        name: 'Bug',
        color: 'tomato',
      },
      {
        id: LABEL_STRESS_FEATURE,
        board_id: STRESS_BOARD_ID,
        name: 'Feature',
        color: 'blue',
      },
    ],
    cards: [
      card(501, LIST_TODO, 'Write launch checklist', 'a0'),
      card(502, LIST_TODO, 'Fix login redirect', 'a1'),
      card(503, LIST_DOING, 'Polish drag and drop', 'a0', tomorrow),
      card(504, LIST_DONE, 'Set up CI', 'a0'),
      card(505, LIST_DONE, 'Pick design tokens', 'a1'),
      ...stress,
    ],
    card_labels: [
      { card_id: id(502), label_id: LABEL_BUG },
      { card_id: id(503), label_id: LABEL_DESIGN },
      { card_id: id(505), label_id: LABEL_DESIGN },
      // Every seventh stress card is a bug, every eleventh a feature
      ...stress.flatMap((row, index) => [
        ...(index % 7 === 0
          ? [{ card_id: row.id, label_id: LABEL_STRESS_BUG }]
          : []),
        ...(index % 11 === 0
          ? [{ card_id: row.id, label_id: LABEL_STRESS_FEATURE }]
          : []),
      ]),
    ],
    card_assignees: [
      { card_id: id(503), user_id: DEMO_USER_ID },
      ...stress
        .filter((_, index) => index % 13 === 0)
        .map((row) => ({ card_id: row.id, user_id: DEMO_USER_ID })),
    ],
    checklists: [
      {
        id: CHECKLIST_LAUNCH,
        card_id: id(501),
        title: 'Launch prep',
        position: 'a0',
      },
    ],
    checklist_items: [
      {
        id: id(611),
        checklist_id: CHECKLIST_LAUNCH,
        text: 'Write the announcement',
        done: true,
        position: 'a0',
      },
      {
        id: id(612),
        checklist_id: CHECKLIST_LAUNCH,
        text: 'Review with design',
        done: false,
        position: 'a1',
      },
      {
        id: id(613),
        checklist_id: CHECKLIST_LAUNCH,
        text: 'Schedule the post',
        done: false,
        position: 'a2',
      },
    ],
    comments: [
      {
        id: id(701),
        card_id: id(503),
        author_id: DEMO_USER_ID,
        body: 'Looks good, the overlay no longer tilts.',
        created_at: hoursAgo(2),
      },
    ],
    attachments: [],
    activities: [
      {
        id: id(801),
        board_id: BOARD_ID,
        card_id: id(503),
        actor_id: DEMO_USER_ID,
        type: 'card.created',
        payload: { listId: LIST_TODO },
        created_at: hoursAgo(26),
      },
      {
        id: id(802),
        board_id: BOARD_ID,
        card_id: id(503),
        actor_id: DEMO_USER_ID,
        type: 'card.moved',
        payload: { fromListId: LIST_TODO, toListId: LIST_DOING },
        created_at: hoursAgo(3),
      },
    ],
    // Invites only exist against Supabase; the mock has no RPCs for them
    invites: [],
  };
}

// Offline development keeps its data across reloads, so a move survives a
// refresh the way it would against a real backend. Bump the version when the
// seed changes shape and stale data is thrown away. Tests run with the mock
// transport off and always start from the seed.
const STORAGE_KEY = 'kanban:mock-db';
const SEED_VERSION = 4;
const persistent = import.meta.env.VITE_API_MOCK === 'true';

function load(): Db {
  if (!persistent) return seed();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const stored = raw
      ? (JSON.parse(raw) as { version: number; db: Db })
      : null;
    return stored?.version === SEED_VERSION ? stored.db : seed();
  } catch {
    return seed();
  }
}

export const db: Db = load();

// Called by the handlers after every write
export function persistDb() {
  if (!persistent) return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: SEED_VERSION, db }),
    );
  } catch {
    // Storage full or blocked: the change lives until the next reload
  }
}

export function resetDb() {
  Object.assign(db, seed());
  if (persistent) localStorage.removeItem(STORAGE_KEY);
}

export function isTableName(name: string): name is TableName {
  return name in db;
}
