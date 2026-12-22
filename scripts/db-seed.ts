/**
 * npm run db:seed — syncs lib/exam-registry.ts + data/**\/*-questions.json into Postgres.
 * Idempotent; safe to run on every deploy. Run `npm run db:migrate` first.
 */
import { setDb, getDb } from '../lib/server/db';
import { syncContent } from '../lib/server/content-sync';

async function main() {
  process.loadEnvFile?.('.env.local');
  setDb(null);
  const report = await syncContent(getDb());
  console.log(
    `Synced ${report.exams} exams, ${report.questions} questions (${report.changed} changed, ${report.deactivated} deactivated)`
  );
  if (report.missingBanks.length) console.warn(`Exams without a question bank: ${report.missingBanks.join(', ')}`);
  if (report.orphanBanks.length) console.warn(`Banks without a registry entry (skipped): ${report.orphanBanks.join(', ')}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
