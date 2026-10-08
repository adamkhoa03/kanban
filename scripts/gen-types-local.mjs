// Generates src/types/database.types.ts from the migrations alone: the schema is
// applied to an in-memory PGlite, served over TCP for a moment, and read by the
// Supabase CLI. No Supabase project or Docker needed.
import { execFile, execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = path.join(root, 'supabase', 'migrations');
const outFile = path.join(root, 'src', 'types', 'database.types.ts');
const port = 54339;

const require = createRequire(import.meta.url);
const binOf = (pkg) => {
  const pkgJson = require(`${pkg}/package.json`);
  const bin = typeof pkgJson.bin === 'string' ? pkgJson.bin : pkgJson.bin[pkg];
  return path.join(path.dirname(require.resolve(`${pkg}/package.json`)), bin);
};

const db = await PGlite.create();
// Migrations reference auth.users, auth.uid() and the API roles, which
// Supabase provides outside our migrations; only what they touch is stubbed
// here, auth.uid() exactly as Supabase defines it
await db.exec(`
  create schema auth;
  create table auth.users (
    id uuid primary key,
    email text,
    raw_user_meta_data jsonb not null default '{}'::jsonb
  );
  create function auth.uid() returns uuid language sql stable as $$
    select coalesce(
      nullif(current_setting('request.jwt.claim.sub', true), ''),
      (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
    )::uuid
  $$;
  create role anon nologin;
  create role authenticated nologin;
`);
for (const file of readdirSync(migrationsDir)
  .filter((f) => f.endsWith('.sql'))
  .sort()) {
  await db.exec(readFileSync(path.join(migrationsDir, file), 'utf8'));
}

const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1' });
await server.start();

try {
  // Async on purpose: the socket server above needs the event loop while the CLI connects
  const { stdout: types } = await promisify(execFile)(
    process.execPath,
    [
      binOf('supabase'),
      'gen',
      'types',
      'typescript',
      '--db-url',
      `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable`,
      '--schema',
      'public',
    ],
    { encoding: 'utf8' },
  );
  writeFileSync(outFile, types);
  execFileSync(process.execPath, [binOf('prettier'), '--write', outFile], {
    stdio: 'inherit',
  });
  console.log(`wrote ${path.relative(root, outFile)}`);
} finally {
  await server.stop();
  await db.close();
}
