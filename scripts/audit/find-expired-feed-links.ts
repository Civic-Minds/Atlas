/**
 * Weekly link finder for agencies on expired timetables (CIV-1360).
 *
 * After the weekly refresh, report-stale-feeds.ts keeps one open GitHub issue listing the public
 * agencies whose timetable has expired. This script asks Claude (with web search) to look for a
 * newer official GTFS link for each of them, or for evidence that the service ended, checks every
 * suggested link itself, and posts the results as one comment on that issue.
 *
 * It only suggests. It never edits agency config, never writes to R2 and never changes a data
 * file. With no ANTHROPIC_API_KEY it prints one line and exits 0, and it always exits 0 so it can
 * never fail the refresh.
 *
 *   npx tsx scripts/audit/find-expired-feed-links.ts [--dry-run] [--limit N]   (reads public/data/index.json)
 *
 * --dry-run prints the comment instead of posting it (it still calls Claude, so it needs the key).
 * --limit N checks at most N agencies this run, for a small manual test (CIV-1362).
 *
 * The workflow log (never the comment) also gets one line per agency with the stop reason, the
 * searches and tokens used, and a run total with an estimated cost (CIV-1362).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseLimitArg } from './expired-feed-links/comment';
import { runLinkFinder } from './expired-feed-links/run';
import type { GhRunner, IndexAgency } from './expired-feed-links/types';

// The finder's code lives in expired-feed-links/, grouped by job; this file stays the entry point
// and re-exports what tests and importers use (CIV-4158).
export * from './expired-feed-links/config';
export * from './expired-feed-links/types';
export { dateInWords, rotateForWeek, weekIndex } from './expired-feed-links/dates';
export { expiredAgencies, isKnownFeedUrl, normalizedUrl, parseFinderAnswer, publicHttpUrl } from './expired-feed-links/agencies';
export { inspectGtfsZip } from './expired-feed-links/gtfsZip';
export { checkLink } from './expired-feed-links/linkCheck';
export { estimatedCostUsd, runTotalLines, statsLine } from './expired-feed-links/usage';
export { findForAgency } from './expired-feed-links/lookup';
export { formatComment, findOpenIssue, hasFinderCommentThisWeek, parseLimitArg } from './expired-feed-links/comment';
export { agencyPrompt, createClaudeAsk, systemPrompt } from './expired-feed-links/claudeAsk';
export { runLinkFinder } from './expired-feed-links/run';
export type { RunOptions, RunOutcome } from './expired-feed-links/run';

if (process.argv[1]?.endsWith('find-expired-feed-links.ts')) {
  const limitArg = parseLimitArg(process.argv.slice(2));
  if ('error' in limitArg) {
    console.log(limitArg.error);
    process.exit(0);
  }
  const gh: GhRunner = (args, input) => execFileSync('gh', args, { encoding: 'utf8', input, maxBuffer: 16 * 1024 * 1024 });
  const index = JSON.parse(readFileSync('public/data/index.json', 'utf8')) as { agencies: IndexAgency[] };
  runLinkFinder({ env: process.env, agencies: index.agencies, dryRun: process.argv.includes('--dry-run'), limit: limitArg.limit, gh })
    .catch(error => console.log(`Link finder stopped: ${error instanceof Error ? error.message : String(error)}`))
    // Exit outright, so a request that is slow to stop can never hold the step open.
    .finally(() => process.exit(0));
}
