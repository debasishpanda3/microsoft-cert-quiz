/**
 * lib/server/db.ts
 *
 * Postgres access for Vercel serverless functions. Uses Neon's HTTP driver: one stateless fetch per
 * query (no connection pool to exhaust), and `batch` runs several statements as one atomic transaction.
 * Server-only: never import from client components.
 *
 * Tests inject an in-process Postgres (PGlite) through setDb().
 */
import { neon } from '@neondatabase/serverless';

/** A result row. `object` (not an index signature) so plain interfaces can be used as row types. */
export type Row = object;
export interface Stmt {
  text: string;
  params?: unknown[];
}

export interface Db {
  query<T extends Row = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
  /** Runs all statements in a single transaction (all-or-nothing) and returns each result set. */
  batch(stmts: Stmt[]): Promise<Row[][]>;
}

export class DbNotConfiguredError extends Error {
  constructor() {
    super('DATABASE_URL is not set');
    this.name = 'DbNotConfiguredError';
  }
}

/** Vercel's Neon integration sets DATABASE_URL; POSTGRES_URL is the older Vercel Postgres name. */
export function databaseUrl(): string {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}

let override: Db | null = null;
let cached: { url: string; db: Db } | null = null;

export function setDb(db: Db | null): void {
  override = db;
}

export function getDb(): Db {
  if (override) return override;
  const url = databaseUrl();
  if (!url) throw new DbNotConfiguredError();
  if (cached?.url === url) return cached.db;

  const sql = neon(url);
  const db: Db = {
    query: async <T extends Row = Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await sql.query(text, params)) as T[],
    batch: async (stmts) =>
      (await sql.transaction(stmts.map((s) => sql.query(s.text, s.params ?? [])))) as Row[][],
  };
  cached = { url, db };
  return db;
}

/** Postgres SQLSTATE of a driver error, e.g. '23505' for a unique violation. */
export function pgErrorCode(err: unknown): string | undefined {
  return typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : undefined;
}
