/**
 * lib/server/migrate.ts
 *
 * Minimal forward-only SQL migration runner. Files in db/migrations/ run in filename order, each in its
 * own transaction, and are recorded in schema_migrations. Driver-agnostic: scripts/db-migrate.ts plugs in
 * Neon, the tests plug in PGlite.
 */
import fs from 'node:fs';
import path from 'node:path';

export interface MigrationRunner {
  exec(sql: string): Promise<void>;
  applied(): Promise<string[]>;
  record(name: string): Promise<void>;
}

export const MIGRATIONS_DIR = path.join(process.cwd(), 'db', 'migrations');

export function listMigrations(dir: string = MIGRATIONS_DIR): { name: string; sql: string }[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((name) => ({ name, sql: fs.readFileSync(path.join(dir, name), 'utf8') }));
}

/** Applies every pending migration and returns the names that ran. */
export async function migrate(runner: MigrationRunner, dir: string = MIGRATIONS_DIR): Promise<string[]> {
  await runner.exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())'
  );
  const done = new Set(await runner.applied());
  const ran: string[] = [];

  for (const m of listMigrations(dir)) {
    if (done.has(m.name)) continue;
    await runner.exec('BEGIN');
    try {
      await runner.exec(m.sql);
      await runner.record(m.name);
      await runner.exec('COMMIT');
    } catch (err) {
      await runner.exec('ROLLBACK');
      throw new Error(`Migration ${m.name} failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    ran.push(m.name);
  }
  return ran;
}
