/**
 * CIV-4025: review-page critic. Runs on GitHub Actions when a review page is marked ready.
 *
 * Reads one review page folder (index.html, its pictures, manifest.json), Ryan's words on
 * the Linear item and every GitHub issue it links, and the commits on main since the
 * pictures were taken. One Claude call checks every picture against every complaint and
 * the manager's page check, then posts a pass/fail comment on the Linear item, one line
 * per complaint.
 *
 * Usage: tsx scripts/agents/review-critic.ts --page <dir> [--repo <Atlas checkout on main>] [--dry-run]
 * Env: ANTHROPIC_API_KEY_REVIEW_CRITIC, LINEAR_API_KEY_REVIEW_CRITIC, GITHUB_TOKEN (optional).
 *
 * Public repo: prints only counts, IDs, verdict and cost. Never issue text or quotes.
 */
import Anthropic from '@anthropic-ai/sdk';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { runAgent, type RunAgentResult } from './lib/claude';
import { getGithubIssue, githubIssueRefs, type GithubIssue } from './lib/github';
import { LinearClient, type LinearIssue } from './lib/linear';
import { runSummaryLines, writeSummary } from './lib/summary';

export const MODEL = 'claude-opus-5-5';
export const MAX_TURNS = 2;
export const MAX_TOKENS_PER_TURN = 32_000;
/** Ryan's name as Linear shows it on his own comments. */
export const RYAN = 'Ryan Hanna';
const IMAGE_TYPES: Record<string, 'image/png' | 'image/jpeg' | 'image/webp'> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

export interface Manifest {
  /** Linear identifier, e.g. CIV-3965. */
  issue: string;
  /** main commit the pictures were taken on (merge-base of the 5182 checkout with main). */
  shotMainSha?: string;
}

export const CHECKS = [
  'today_matches_main',
  'no_placeholder_or_unknown_state',
  'before_after_side_by_side',
  'every_option_has_its_own_picture',
  'captions_match_pictures',
  'pairs_differ_only_in_what_is_asked',
  'one_plain_question',
  'plain_first_line_with_example',
  'recommended_marked_with_rider_tradeoff',
  'no_jargon_ids_or_unasked_words',
  'real_app_components_in_place',
  'legible_at_laptop_width',
] as const;

export const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['complaints', 'checks'],
  properties: {
    complaints: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['quote', 'source', 'verdict', 'pictures', 'reason'],
        properties: {
          quote: { type: 'string', description: "Ryan's exact words, verbatim" },
          source: { type: 'string', description: 'Where: "Linear 2026-12-02" or "GitHub #2169"' },
          verdict: { type: 'string', enum: ['pass', 'fail', 'not_applicable'] },
          pictures: { type: 'array', items: { type: 'string' }, description: 'File names checked' },
          reason: { type: 'string', description: 'One short plain sentence' },
        },
      },
    },
    checks: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'verdict', 'reason'],
        properties: {
          name: { type: 'string', enum: [...CHECKS] },
          verdict: { type: 'string', enum: ['pass', 'fail'] },
          reason: { type: 'string' },
        },
      },
    },
  },
} as const;

export interface CriticVerdict {
  complaints: { quote: string; source: string; verdict: 'pass' | 'fail' | 'not_applicable'; pictures: string[]; reason: string }[];
  checks: { name: (typeof CHECKS)[number]; verdict: 'pass' | 'fail'; reason: string }[];
}

export const SYSTEM = `You check an Atlas review page before it goes to Ryan, the product owner. Atlas is a transit map web app. A review page asks Ryan one question and shows, per option, a "Today" picture beside an "Option N" picture.

Your job has three parts.

1. Ryan's complaints. Find every complaint Ryan has made on this item and its GitHub issues: text written by Ryan, and his words quoted in descriptions or by others (quotes marked "Ryan:" or in quotation marks after his name). List each one with his exact words, verbatim, and where it came from. Then look at every picture and decide whether any picture still shows what he complained about. "fail" means a picture still shows it, or an option would bring it back. "pass" means no picture shows it. "not_applicable" means the complaint is about something these pictures cannot show. Name the picture files you checked.

2. Today matches main. You get the commits merged to main since the pictures were taken. If one of them plausibly changes what the "Today" picture shows (a fix to this card, this route, this item or an item it names), the Today picture may be stale: fail today_matches_main and name the commit. If a Today picture shows something a shipped fix (named in the comments as done or merged) should have changed, fail it too: either the picture is stale or the fix does not work. If no commits are listed and the base is known, pass.

3. The page check. Judge each check by the pictures and the page HTML:
- no_placeholder_or_unknown_state: no picture shows placeholder text, lorem ipsum, "undefined", "NaN", "null", "Unknown", "TODO", an empty card, a loading spinner, an error, or a blank map.
- before_after_side_by_side: each option is a Today/Option pair side by side, before on the left; never stacked.
- every_option_has_its_own_picture: each option has its own picture (an option that keeps today's screen may reuse today's picture).
- captions_match_pictures: each picture shows what its caption and option label say (e.g. "several agencies late" really shows several).
- pairs_differ_only_in_what_is_asked: in each pair, nothing differs except what the question is about (a cut-off name, a different time, zoom, or leftover markers fail).
- one_plain_question: the page asks exactly one thing (or clearly separated picks), short, with two or three options.
- plain_first_line_with_example: the page opens with one plain line saying what he is looking at, with one plain example; no paragraph.
- recommended_marked_with_rider_tradeoff: exactly one option per pick is marked (Recommended); if the page gives a reason, it is what riders gain or lose, not "it undoes an earlier rule".
- no_jargon_ids_or_unasked_words: no ticket IDs, branch names, code names, field names or px values; no new on-screen words in an option that Ryan did not ask for.
- real_app_components_in_place: mocks are the real Atlas screen, the element in place on the map or card, never a bare component on a blank page or a hand-drawn chart.
- legible_at_laptop_width: text in each picture would be readable on a laptop screen (~1280 px wide page, two pictures side by side).

Be strict: Ryan has had the same problem reach him several times. When unsure whether a picture shows a complaint, fail it and say what to look at. Each reason is one short plain sentence a non-engineer understands.`;

export function readPage(dir: string): { html: string; manifest: Manifest; images: { name: string; data: Buffer; type: (typeof IMAGE_TYPES)[string] }[] } {
  const htmlPath = path.join(dir, 'index.html');
  if (!existsSync(htmlPath)) throw new Error(`No index.html in ${dir}`);
  const html = readFileSync(htmlPath, 'utf8');
  const manifestPath = path.join(dir, 'manifest.json');
  if (!existsSync(manifestPath)) throw new Error(`No manifest.json in ${dir}`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Manifest;
  if (!/^[A-Z]+-\d+$/.test(manifest.issue ?? '')) throw new Error('manifest.json needs "issue" like CIV-1234');

  const names = [...new Set([...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]))];
  const images = names.map((name) => {
    const file = path.join(dir, name);
    const type = IMAGE_TYPES[path.extname(name).toLowerCase()];
    if (!type) throw new Error(`Unsupported picture type: ${name}`);
    if (!existsSync(file)) throw new Error(`Picture missing: ${name}`);
    return { name, data: readFileSync(file), type };
  });
  if (!images.length) throw new Error('Page has no pictures');
  return { html, manifest, images };
}

/** Commits on main since the pictures were taken, newest first. */
export function commitsSince(repo: string, sha: string | undefined): { known: boolean; lines: string[] } {
  if (!sha) return { known: false, lines: [] };
  try {
    const out = execFileSync('git', ['-C', repo, 'log', '--first-parent', '--format=%h %cs %s', `${sha}..HEAD`, '-n', '200'], {
      encoding: 'utf8',
    });
    return { known: true, lines: out.split('\n').filter(Boolean) };
  } catch {
    return { known: false, lines: [] };
  }
}

export function itemText(issue: LinearIssue): string {
  const comments = issue.comments
    .map((c) => `--- Linear comment ${c.createdAt.slice(0, 10)} by ${c.author ?? 'unknown'}${c.parentId ? ' (reply)' : ''}:\n${c.body}`)
    .join('\n\n');
  return `Linear ${issue.identifier}: ${issue.title}\nStatus: ${issue.state}\n\nDescription:\n${issue.description}\n\n${comments}`;
}

export function githubText(gh: GithubIssue): string {
  const comments = gh.comments.map((c) => `--- GitHub #${gh.number} comment ${c.createdAt.slice(0, 10)} by ${c.author}:\n${c.body}`).join('\n\n');
  return `GitHub #${gh.number}: ${gh.title}\n\n${gh.body}\n\n${comments}`;
}

export function formatComment(v: CriticVerdict, r: Pick<RunAgentResult, 'costUsd'>): { body: string; passed: boolean } {
  const failedComplaints = v.complaints.filter((c) => c.verdict === 'fail');
  const failedChecks = v.checks.filter((c) => c.verdict === 'fail');
  const missing = CHECKS.filter((name) => !v.checks.some((c) => c.name === name));
  const passed = failedComplaints.length === 0 && failedChecks.length === 0 && missing.length === 0;
  const mark = (verdict: string) => (verdict === 'pass' ? '✅' : verdict === 'fail' ? '❌' : '➖');
  const lines = [
    `**Review critic: ${passed ? 'PASS' : 'FAIL'}** (${v.complaints.length} of Ryan's complaints checked, ${failedComplaints.length} still showing; ${failedChecks.length + missing.length} page checks failed)`,
    '',
    "Ryan's complaints:",
    ...(v.complaints.length ? v.complaints.map((c) => `- ${mark(c.verdict)} "${c.quote}" (${c.source}): ${c.reason}`) : ['- none found on the item or its GitHub issues']),
    '',
    'Page checks:',
    ...v.checks.map((c) => `- ${mark(c.verdict)} ${c.name.replace(/_/g, ' ')}: ${c.reason}`),
    ...missing.map((name) => `- ❌ ${name.replace(/_/g, ' ')}: not checked`),
    '',
    `_Automated check (CIV-4025), cost $${r.costUsd.toFixed(2)}._`,
  ];
  return { body: lines.join('\n'), passed };
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main(): Promise<void> {
  const pageDir = arg('--page');
  if (!pageDir) throw new Error('--page <dir> is required');
  const repo = arg('--repo') ?? process.cwd();
  const dryRun = process.argv.includes('--dry-run');

  const anthropicKey = process.env.ANTHROPIC_API_KEY_REVIEW_CRITIC;
  const linearKey = process.env.LINEAR_API_KEY_REVIEW_CRITIC;
  if (!anthropicKey) throw new Error('ANTHROPIC_API_KEY_REVIEW_CRITIC is not set');
  if (!linearKey) throw new Error('LINEAR_API_KEY_REVIEW_CRITIC is not set');

  const page = readPage(pageDir);
  const linear = new LinearClient(linearKey);
  const issue = await linear.getIssue(page.manifest.issue);

  const refs = githubIssueRefs(`${issue.description}\n${issue.comments.map((c) => c.body).join('\n')}\n${issue.attachments.map((a) => a.url).join('\n')}`);
  const ghIssues: GithubIssue[] = [];
  for (const n of refs.slice(0, 10)) {
    try {
      ghIssues.push(await getGithubIssue(n));
    } catch {
      // An unreadable issue (e.g. a PR number) is skipped; the count below shows it.
    }
  }
  const commits = commitsSince(repo, page.manifest.shotMainSha);

  const content: Anthropic.Beta.BetaContentBlockParam[] = [
    {
      type: 'text',
      text: [
        '<review_page_html>',
        page.html,
        '</review_page_html>',
        '',
        '<linear_item>',
        itemText(issue),
        '</linear_item>',
        '',
        ...ghIssues.flatMap((g) => ['<github_issue>', githubText(g), '</github_issue>', '']),
        '<commits_on_main_since_pictures>',
        commits.known ? (commits.lines.length ? commits.lines.join('\n') : '(none)') : '(unknown: the page did not record which main commit its pictures were taken on; fail today_matches_main)',
        '</commits_on_main_since_pictures>',
        '',
        `Ryan's name on Linear is "${RYAN}". The pictures follow, each preceded by its file name.`,
      ].join('\n'),
    },
    ...page.images.flatMap((img): Anthropic.Beta.BetaContentBlockParam[] => [
      { type: 'text', text: `Picture file: ${img.name}` },
      { type: 'image', source: { type: 'base64', media_type: img.type, data: img.data.toString('base64') } },
    ]),
  ];

  const result = await runAgent({
    client: new Anthropic({ apiKey: anthropicKey }),
    model: MODEL,
    system: SYSTEM,
    content,
    outputSchema: OUTPUT_SCHEMA as unknown as Record<string, unknown>,
    effort: 'high',
    maxTurns: MAX_TURNS,
    maxTokensPerTurn: MAX_TOKENS_PER_TURN,
  });

  const summary = runSummaryLines('Review critic', issue.identifier, result);
  summary.push('', `Pictures: ${page.images.length} · GitHub issues read: ${ghIssues.length} of ${refs.length} · commits since pictures: ${commits.known ? commits.lines.length : 'unknown'}`);

  const verdict = result.json as CriticVerdict | null;
  if (!verdict || result.stopReason === 'refusal') {
    summary.push('', `No verdict (stop: ${result.stopReason}). Nothing posted.`);
    writeSummary(summary);
    process.exitCode = 1;
    return;
  }

  const { body, passed } = formatComment(verdict, result);
  summary.push('', `Verdict: ${passed ? 'PASS' : 'FAIL'} · complaints ${verdict.complaints.length} (failed ${verdict.complaints.filter((c) => c.verdict === 'fail').length}) · page checks failed ${verdict.checks.filter((c) => c.verdict === 'fail').length}`);

  if (dryRun) {
    // Local runs only: the comment holds Ryan's words, so it never goes to an Actions log.
    if (!process.env.GITHUB_ACTIONS) process.stdout.write(`\n${body}\n`);
    summary.push('', 'Dry run: nothing posted.');
  } else {
    const posted = await linear.addComment(issue.id, body);
    summary.push('', `Posted Linear comment ${posted.id}.`);
  }
  writeSummary(summary);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err: unknown) => {
    // Error messages here carry no item text (only HTTP codes and file names).
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
