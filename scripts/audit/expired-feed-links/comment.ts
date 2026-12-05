import { ISSUE_TITLE, MARKER, MAX_AGENCIES_PER_RUN, MAX_CHECKED_URLS, MAX_COMMENT_CHARS, MAX_RUN_MINUTES, MAX_SEARCHES_PER_AGENCY } from './config';
import { dashed, weekIndex } from './dates';
import type { AgencyResult, CapHit, FinderAgency, GhRunner } from './types';

const CAP_TEXT: Record<CapHit, string> = {
  searches: `the limit of ${MAX_SEARCHES_PER_AGENCY} web searches was reached`,
  output: 'the answer ran past the length limit',
  requests: 'the search did not finish within the request limit',
};

const resultText = (result: AgencyResult): string => {
  switch (result.kind) {
    case 'link':
      return `suggested link <${result.linkUrl}> (${result.check.verified ? 'checked' : 'unverified'}: ${result.check.detail}), found on <${result.sourcePageUrl}>`;
    case 'ended':
      return `service ended, according to <${result.sourcePageUrl}>`;
    case 'nothing':
      return result.reason ? `nothing found (${result.reason})` : 'nothing found';
    case 'capped':
      return `not fully checked this week (${CAP_TEXT[result.cap]})`;
    case 'error':
      return 'nothing found (error)';
  }
};

/** The pages the model said it looked at, as an indented line under the agency's own line. */
const lookedAtLine = (result: AgencyResult): string => {
  const urls = result.kind === 'nothing' || result.kind === 'capped' ? (result.checkedUrls ?? []).slice(0, MAX_CHECKED_URLS) : [];
  return urls.length ? `\n  - looked at: ${urls.map(url => `<${url}>`).join(', ')}` : '';
};

const markerLine = (today: string) => `<!-- ${MARKER} ${dashed(today)} -->`;

/**
 * Reads --limit from the command line ("--limit 3" or "--limit=3"). No flag gives no limit. The
 * value must be a whole number of at least 1, and is capped at MAX_AGENCIES_PER_RUN.
 */
export function parseLimitArg(argv: string[]): { limit?: number } | { error: string } {
  const at = argv.findIndex(arg => arg === '--limit' || arg.startsWith('--limit='));
  if (at === -1) return {};
  const value = argv[at] === '--limit' ? argv[at + 1] : argv[at].slice('--limit='.length);
  if (value === undefined || !/^[0-9]+$/.test(value.trim()) || Number(value) < 1) {
    return { error: `--limit needs a whole number of at least 1 (got ${value === undefined ? 'nothing' : JSON.stringify(value.slice(0, 40))}): nothing was checked.` };
  }
  return { limit: Math.min(Number(value), MAX_AGENCIES_PER_RUN) };
}

const notCheckedLine = (notChecked: number, limit?: number): string | null => {
  const more = `${notChecked} more ${notChecked === 1 ? 'agency was' : 'agencies were'} not checked`;
  if (limit != null) {
    const limited = `This run was limited to ${limit} ${limit === 1 ? 'agency' : 'agencies'}`;
    return notChecked > 0 ? `${limited}: ${more}.` : `${limited}.`;
  }
  return notChecked > 0
    ? `${more} this week (the finder stops at ${MAX_AGENCIES_PER_RUN} agencies or ${MAX_RUN_MINUTES} minutes per run).`
    : null;
};

/**
 * The weekly comment: a dated heading, then one line per agency, with the pages the model looked
 * at under a "nothing found" or "not fully checked" line. Always short enough for GitHub to accept. A run started with --limit says so in place of the weekly "not checked" line.
 */
export function formatComment(
  results: Array<{ agency: FinderAgency; result: AgencyResult }>,
  today: string,
  notChecked = 0,
  limit?: number,
): string {
  const head = [
    markerLine(today),
    `### Link finder, ${dashed(today)}`,
    '',
    'Suggestions only: nothing in Atlas was changed. Claude searched the web for each agency, and this script then opened every suggested link to check it.',
    '',
  ];
  const note = notCheckedLine(notChecked, limit);
  const tail = [...(note ? ['', note] : []), ''];
  const lines = results.map(({ agency, result }) => `- ${agency.name.replace(/\s+/g, ' ')} (\`${agency.slug}\`): ${resultText(result)}${lookedAtLine(result)}`);
  // Keep whole lines while they fit, leaving room for the "cut short" line.
  const budget = MAX_COMMENT_CHARS - [...head, ...tail].join('\n').length - 200;
  const kept: string[] = [];
  let used = 0;
  for (const line of lines) {
    if (used + line.length + 1 > budget) break;
    kept.push(line);
    used += line.length + 1;
  }
  const dropped = lines.length - kept.length;
  const cut = dropped > 0
    ? ['', `List cut short: ${dropped} more ${dropped === 1 ? 'result' : 'results'} did not fit in one comment.`]
    : [];
  return [...head, ...kept, ...cut, ...tail].join('\n').slice(0, MAX_COMMENT_CHARS);
}

/**
 * True when the issue already has a finder comment from the same calendar week (Monday to Sunday,
 * UTC) as today. The finder's own comments are recognised by the dated marker on their first line.
 */
export function hasFinderCommentThisWeek(bodies: string[], today: string): boolean {
  return bodies.some(body => {
    const match = body.match(new RegExp(`<!-- ${MARKER} (\\d{4})-(\\d{2})-(\\d{2}) -->`));
    return match != null && weekIndex(`${match[1]}${match[2]}${match[3]}`) === weekIndex(today);
  });
}

/** Number of the open "Agencies on expired timetables" issue, or null. */
export function findOpenIssue(gh: GhRunner): number | null {
  const out = gh(['issue', 'list', '--state', 'open', '--search', `"${ISSUE_TITLE}" in:title`, '--json', 'number,title']);
  const issues = JSON.parse(out || '[]') as Array<{ number: number; title: string }>;
  return issues.find(issue => issue.title === ISSUE_TITLE)?.number ?? null;
}
