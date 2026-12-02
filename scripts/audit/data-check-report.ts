/**
 * CIV-3786 (Ryan picked "1", 2026-12-02: one report, not one big pipeline): one run of the data checks, one list of what
 * they find, by check, agency and route. The checks stay where they are; each one wired in here adds its findings.
 * Read-only: reads the live release, never writes to R2.
 *
 *   npx tsx scripts/audit/data-check-report.ts [--dir <folder of <slug>.json>] [--json out.json] [--count]
 *
 * Prints the report as Markdown (the refresh workflow keeps one open "Data check report" issue with it), or with --count
 * only the number of findings. A new check joins by adding one entry to CHECKS.
 */
import { writeFileSync } from 'node:fs';
import { CARD_TEXT_KINDS } from './cardTextCheck';
import { runCardTextAudit } from './audit-card-text';

interface ReportFinding { agency: string; route?: string; where?: string; text: string }
interface CheckResult { findings: ReportFinding[]; notRead?: string[] }
interface Check { id: string; title: string; catches: string; run: () => Promise<CheckResult> }

const KIND_TITLES: Record<typeof CARD_TEXT_KINDS[number], string> = {
  'placeholder-name': 'A destination that is a placeholder, not a place ("to Route")',
  'raw-id': 'A destination that is an ID, not a name ("to Eu_2025", "to 290")',
  'route-as-place': "A destination that is the route's own number (\"to Route 761\")",
  'blank-figure': 'A row with a name and nothing beside it, on a card that shows figures elsewhere',
  'duplicate-row': 'Two rows in one direction with the same words',
};

const PERIOD_WORDS: Record<string, string> = { amPeak: 'AM peak', midday: 'midday', pmPeak: 'PM peak', evening: 'evening', late: 'late', overnight: 'overnight' };

/** One Check per card-text kind, from one sweep of the route cards. */
function cardTextChecks(): Check[] {
  let sweep: ReturnType<typeof runCardTextAudit> | null = null;
  return CARD_TEXT_KINDS.map(kind => ({
    id: `card-text:${kind}`,
    title: KIND_TITLES[kind],
    catches: 'Route card text, read from the card itself for every route, day and part of the day',
    run: async () => {
      sweep ??= runCardTextAudit();
      const { findings, failed } = await sweep;
      return {
        findings: findings.filter(f => f.kind === kind).map(f => ({
          agency: f.agency, route: f.route, where: `${f.day} ${PERIOD_WORDS[f.period] ?? f.period}, direction ${f.direction}`, text: f.text,
        })),
        notRead: failed.map(f => `${f.slug} (${f.reason})`),
      };
    },
  }));
}

const CHECKS: Check[] = [...cardTextChecks()];

/** Findings for one check, folded to one line per agency and route with the days and times it shows on. */
function checkSection(check: Check, result: CheckResult): string[] {
  const lines = [`### ${check.title}`, '', `${result.findings.length} found.`];
  if (result.findings.length === 0) return [...lines, ''];
  const byRoute = new Map<string, { text: Set<string>; where: string[] }>();
  for (const f of result.findings) {
    const key = `${f.agency} ${f.route ?? ''}`.trim();
    const e = byRoute.get(key) ?? byRoute.set(key, { text: new Set(), where: [] }).get(key)!;
    e.text.add(f.text);
    if (f.where) e.where.push(f.where);
  }
  const agencies = new Set(result.findings.map(f => f.agency)).size;
  lines[2] = `${result.findings.length} found, on ${byRoute.size} routes in ${agencies} agencies.`;
  lines.push('', '| Agency and route | Text | Where (first 3) |', '| --- | --- | --- |');
  for (const [key, e] of [...byRoute].sort(([a], [b]) => a.localeCompare(b)).slice(0, 200)) {
    const where = e.where.slice(0, 3).join('; ') + (e.where.length > 3 ? `; +${e.where.length - 3} more` : '');
    lines.push(`| ${cell(key)} | ${cell([...e.text].slice(0, 3).join(' / '))} | ${cell(where)} |`);
  }
  if (byRoute.size > 200) lines.push('', `…and ${byRoute.size - 200} more routes (the JSON has all of them).`);
  return [...lines, ''];
}

/** A Markdown table cell: backslashes first, then pipes, so feed text can't end a cell early (code scanning #61). */
function cell(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
}

const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : undefined;
const results: Array<{ check: Check; result: CheckResult }> = [];
for (const check of CHECKS) results.push({ check, result: await check.run() });
const total = results.reduce((n, r) => n + r.result.findings.length, 0);

if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results.map(({ check, result }) => ({ id: check.id, title: check.title, ...result })), null, 1));
if (args.includes('--count')) {
  console.log(total);
} else {
  const notRead = [...new Set(results.flatMap(r => r.result.notRead ?? []))];
  const out = [
    '# Data check report',
    '',
    `${total} findings from ${CHECKS.length} checks, read from the live release. Updated on every data refresh (CIV-3786).`,
    '',
    '| Check | Found |', '| --- | --- |',
    ...results.map(({ check, result }) => `| ${check.title} | ${result.findings.length} |`),
    '',
    ...results.flatMap(({ check, result }) => checkSection(check, result)),
    ...(notRead.length ? ['### Agencies not read', '', notRead.join(', '), ''] : []),
  ];
  console.log(out.join('\n'));
}
