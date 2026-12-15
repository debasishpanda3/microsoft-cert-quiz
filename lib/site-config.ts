/**
 * lib/site-config.ts
 *
 * Build-time site settings read from NEXT_PUBLIC_* env vars.
 *
 * V1_URL — absolute URL of the frozen v1 deployment (git tag `v1`).
 *   When set, the header and footer show a "Classic UI (v1)" link to it.
 *   When empty, the link is hidden. Set it in .env.local (dev) and in the
 *   Vercel project's environment variables (prod). See README → "v1 UI".
 */
export const V1_URL = (process.env.NEXT_PUBLIC_V1_URL ?? '').trim();

/**
 * SLACK_TEAM_ID - Slack workspace ID (looks like T01ABCDE2F). With it, the People directory
 * opens a person's Slack profile via slack://user?team=<id>&id=<userId>.
 * Without it the directory still shows the @handle with a copy button.
 */
export const SLACK_TEAM_ID = (process.env.NEXT_PUBLIC_SLACK_TEAM_ID ?? '').trim();
