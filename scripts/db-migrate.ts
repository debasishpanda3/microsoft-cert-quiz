/**
 * npm run db:migrate — applies pending db/migrations/*.sql to DATABASE_URL (Neon / Vercel Postgres).
 * Loads .env.local / .env if present. Uses a single WebSocket client so BEGIN/COMMIT share a session.
 */
import { Client, neonConfig } from '@neondatabase/serverless';
import { migrate } from '../lib/server/migrate';

async function main() {
  process.loadEnvFile?.('.env.local');
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('DATABASE_URL is not set (add it to .env.local)');

  // Node 22 has a global WebSocket; the driver needs it for session (multi-statement) support.
  neonConfig.webSocketConstructor = WebSocket as unknown as typeof neonConfig.webSocketConstructor;

  const client = new Client(url);
  await client.connect();
  try {
    const ran = await migrate({
      exec: async (sql) => void (await client.query(sql)),
      applied: async () => (await client.query('SELECT name FROM schema_migrations')).rows.map((r: { name: string }) => r.name),
      record: async (name) => void (await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name])),
    });
    console.log(ran.length ? `Applied: ${ran.join(', ')}` : 'Database is up to date');
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
