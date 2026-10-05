import { http, HttpResponse } from 'msw';

import { db, isTableName, persistDb, type TableName } from '../data';

// Just enough of PostgREST for the queries the api layer sends: eq/neq/in/is
// filters, order, limit, embedded children in `select`, single-object Accept,
// the Prefer header and upsert through `on_conflict`. Anything else answers 400 so a gap is loud, not silent.

type Row = Record<string, unknown>;

type Select = {
  columns: string[] | null;
  embeds: { table: string; select: Select }[];
};

// Child tables reachable from a parent row, by the FK column on the child
const EMBEDS: Partial<Record<TableName, Partial<Record<TableName, string>>>> = {
  workspaces: { boards: 'workspace_id' },
  boards: {
    lists: 'board_id',
    cards: 'board_id',
    labels: 'board_id',
    board_members: 'board_id',
  },
  lists: { cards: 'list_id' },
  cards: {
    card_labels: 'card_id',
    card_assignees: 'card_id',
    checklists: 'card_id',
    comments: 'card_id',
    attachments: 'card_id',
  },
  checklists: { checklist_items: 'checklist_id' },
};

// What the database would fill in for an insert that leaves these out
const DEFAULTS: Partial<Record<TableName, () => Row>> = {
  boards: () => ({ id: crypto.randomUUID(), bg: null, created_by: null }),
  lists: () => ({ id: crypto.randomUUID() }),
  cards: () => ({
    id: crypto.randomUUID(),
    description: null,
    due_at: null,
    created_by: null,
    archived_at: null,
  }),
  labels: () => ({ id: crypto.randomUUID() }),
  checklists: () => ({ id: crypto.randomUUID() }),
  checklist_items: () => ({ id: crypto.randomUUID(), done: false }),
  comments: () => ({
    id: crypto.randomUUID(),
    author_id: null,
    created_at: new Date().toISOString(),
  }),
  activities: () => ({
    id: crypto.randomUUID(),
    actor_id: null,
    card_id: null,
    payload: {},
    created_at: new Date().toISOString(),
  }),
};

const RESERVED_PARAMS = new Set([
  'select',
  'order',
  'limit',
  'offset',
  'on_conflict',
]);

class RestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function splitTopLevel(input: string) {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(input.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(input.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

function parseSelect(input: string | null): Select {
  const select: Select = { columns: [], embeds: [] };
  if (!input) return { columns: null, embeds: [] };

  for (const part of splitTopLevel(input)) {
    const open = part.indexOf('(');
    if (open === -1) {
      if (part === '*') select.columns = null;
      else select.columns?.push(part);
      continue;
    }
    select.embeds.push({
      table: part.slice(0, open),
      select: parseSelect(part.slice(open + 1, -1)),
    });
  }
  return select;
}

function project(table: TableName, row: Row, select: Select): Row {
  const out: Row = select.columns
    ? Object.fromEntries(select.columns.map((column) => [column, row[column]]))
    : { ...row };

  for (const embed of select.embeds) {
    const child = embed.table;
    const fk = isTableName(child) ? EMBEDS[table]?.[child] : undefined;
    if (!isTableName(child) || !fk) {
      throw new RestError(
        400,
        'PGRST200',
        `Could not find a relationship between '${table}' and '${child}'`,
      );
    }
    out[child] = (db[child] as Row[])
      .filter((candidate) => candidate[fk] === row.id)
      .map((candidate) => project(child, candidate, embed.select));
  }
  return out;
}

function compare(a: unknown, b: unknown) {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  return a < b ? -1 : 1;
}

function applyFilters(rows: Row[], params: URLSearchParams) {
  let result = rows;

  for (const [column, raw] of params) {
    if (RESERVED_PARAMS.has(column)) continue;
    const dot = raw.indexOf('.');
    const op = raw.slice(0, dot);
    const value = raw.slice(dot + 1);
    switch (op) {
      case 'eq':
        result = result.filter((row) => String(row[column]) === value);
        break;
      case 'neq':
        result = result.filter((row) => String(row[column]) !== value);
        break;
      case 'in': {
        const values = value.slice(1, -1).split(',');
        result = result.filter((row) => values.includes(String(row[column])));
        break;
      }
      case 'is':
        result = result.filter((row) =>
          value === 'null'
            ? row[column] === null
            : row[column] === (value === 'true'),
        );
        break;
      default:
        throw new RestError(
          400,
          'PGRST100',
          `Operator "${op}" on "${column}" is not emulated`,
        );
    }
  }

  const order = params.get('order');
  if (order) {
    // Applied last-key first so the stable sort yields the full multi-key order
    for (const spec of order.split(',').reverse()) {
      const [column, direction = 'asc'] = spec.split('.');
      const sign = direction === 'desc' ? -1 : 1;
      result = [...result].sort((a, b) => compare(a[column], b[column]) * sign);
    }
  }

  const offset = Number(params.get('offset') ?? 0);
  const limit = params.get('limit');
  return limit
    ? result.slice(offset, offset + Number(limit))
    : result.slice(offset);
}

// Deleting a parent takes its children with it, as the foreign keys cascade
function cascade(table: TableName, removed: Set<Row>) {
  const ids = new Set([...removed].map((row) => row.id));
  for (const [child, fk] of Object.entries(EMBEDS[table] ?? {})) {
    if (!isTableName(child) || !fk) continue;
    const rows = db[child] as Row[];
    const orphans = new Set(rows.filter((row) => ids.has(row[fk])));
    if (orphans.size === 0) continue;
    db[child] = rows.filter((row) => !orphans.has(row)) as never;
    cascade(child, orphans);
  }
}

function tableOf(param: string | readonly string[] | undefined): TableName {
  const name = String(param);
  if (!isTableName(name)) {
    throw new RestError(
      404,
      'PGRST205',
      `Could not find the table 'public.${name}'`,
    );
  }
  return name;
}

function respond(request: Request, rows: Row[], status: number) {
  const wantsRows = request.headers
    .get('prefer')
    ?.includes('return=representation');
  if (request.method !== 'GET' && !wantsRows) {
    return new HttpResponse(null, {
      status: request.method === 'POST' ? 201 : 204,
    });
  }
  if (
    request.headers.get('accept')?.includes('application/vnd.pgrst.object+json')
  ) {
    if (rows.length !== 1) {
      throw new RestError(
        406,
        'PGRST116',
        `JSON object requested, multiple (or no) rows returned`,
      );
    }
    return HttpResponse.json(rows[0], { status });
  }
  return HttpResponse.json(rows, { status });
}

async function guard(resolve: () => Promise<Response> | Response) {
  try {
    return await resolve();
  } catch (error) {
    if (error instanceof RestError) {
      return HttpResponse.json(
        { code: error.code, details: null, hint: null, message: error.message },
        { status: error.status },
      );
    }
    throw error;
  }
}

const url = '*/rest/v1/:table';

export const restHandlers = [
  http.get(url, ({ request, params }) =>
    guard(() => {
      const table = tableOf(params.table);
      const search = new URL(request.url).searchParams;
      const select = parseSelect(search.get('select'));
      const rows = applyFilters(db[table], search).map((row) =>
        project(table, row, select),
      );
      return respond(request, rows, 200);
    }),
  ),

  http.post(url, ({ request, params }) =>
    guard(async () => {
      const table = tableOf(params.table);
      const search = new URL(request.url).searchParams;
      const select = parseSelect(search.get('select'));
      const body = (await request.json()) as Row | Row[];
      const inputs = Array.isArray(body) ? body : [body];
      const rows = db[table] as Row[];
      // Upsert: a row already there on the conflict columns takes the payload's
      // columns only, the way ON CONFLICT DO UPDATE SET ... = excluded.* does
      const conflictKeys = request.headers
        .get('prefer')
        ?.includes('resolution=merge-duplicates')
        ? (search.get('on_conflict') ?? 'id').split(',')
        : null;
      const written = inputs.map((input) => {
        const existing = conflictKeys
          ? rows.find((row) =>
              conflictKeys.every((key) => row[key] === input[key]),
            )
          : undefined;
        if (existing) return Object.assign(existing, input);
        const row = { ...DEFAULTS[table]?.(), ...input };
        rows.push(row);
        return row;
      });
      persistDb();
      return respond(
        request,
        written.map((row) => project(table, row, select)),
        201,
      );
    }),
  ),

  http.patch(url, ({ request, params }) =>
    guard(async () => {
      const table = tableOf(params.table);
      const search = new URL(request.url).searchParams;
      const select = parseSelect(search.get('select'));
      const patch = (await request.json()) as Row;
      const targets = applyFilters(db[table], search);
      for (const row of targets) Object.assign(row, patch);
      persistDb();
      return respond(
        request,
        targets.map((row) => project(table, row, select)),
        200,
      );
    }),
  ),

  http.delete(url, ({ request, params }) =>
    guard(() => {
      const table = tableOf(params.table);
      const search = new URL(request.url).searchParams;
      const select = parseSelect(search.get('select'));
      const targets = new Set(applyFilters(db[table], search));
      const rows = db[table] as Row[];
      db[table] = rows.filter((row) => !targets.has(row)) as never;
      cascade(table, targets);
      persistDb();
      return respond(
        request,
        [...targets].map((row) => project(table, row, select)),
        200,
      );
    }),
  ),
];
