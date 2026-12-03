/**
 * CIV-3786 (Ryan picked "1", 2026-12-02: one report, not one big pipeline): one run of the data checks, one list of what
 * they find, by check, agency and route. The checks stay where they are; each one wired in here adds its findings.
 * Read-only: reads the live release, never writes to R2.
 *
 *   npx tsx scripts/audit/data-check-report.ts [--dir <folder of <slug>.json>] [--json out.json] [--count]
 *     [--previous <last report.md>] [--new <out.txt>]
 *
 * CIV-3971: the report carries a hidden list of the agencies each check found. With --previous (the open issue's body)
 * it lists the agencies new since that report, and --new writes them, one "check: agencies" line each, so the workflow
 * can comment on the issue only when an agency appears that wasn't already there.
 *
 * Prints the report as Markdown (the refresh workflow keeps one open "Data check report" issue with it), or with --count
 * only the number of findings. A new check joins by adding one entry to CHECKS.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { CARD_TEXT_KINDS } from './cardTextCheck';
import { runCardTextAudit } from './audit-card-text';
import { markdownCell } from './markdownCell';
import { agencyMarker, newAgencies, reportAgencies } from './dataCheckAgencies';
import { PERIOD_WORD } from '../../shared/periodWords';
import type { PeriodKey } from '../../shared/rules/periods';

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
          agency: f.agency, route: f.route, where: `${f.day} ${PERIOD_WORD[f.period as PeriodKey] ?? f.period}, direction ${f.direction}`, text: f.text,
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
    lines.push(`| ${markdownCell(key)} | ${markdownCell([...e.text].slice(0, 3).join(' / '))} | ${markdownCell(where)} |`);
  }
  if (byRoute.size > 200) lines.push('', `…and ${byRoute.size - 200} more routes (the JSON has all of them).`);
  return [...lines, ''];
}


const args = process.argv.slice(2);
const opt = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const jsonOut = opt('--json');
const previous = opt('--previous');
const newOut = opt('--new');
const results: Array<{ check: Check; result: CheckResult }> = [];
for (const check of CHECKS) results.push({ check, result: await check.run() });
const total = results.reduce((n, r) => n + r.result.findings.length, 0);
const agenciesNow = Object.fromEntries(results.map(({ check, result }) => [check.id, [...new Set(result.findings.map(f => f.agency))].sort()]));
// No previous report (first run, or no open issue) counts nothing as new: the report itself lists every agency.
const before = previous && existsSync(previous) ? reportAgencies(readFileSync(previous, 'utf8')) : agenciesNow;
const fresh = newAgencies(agenciesNow, before);
const titleOf = new Map(CHECKS.map(c => [c.id, c.title]));
const freshLines = Object.entries(fresh).map(([id, agencies]) => `${titleOf.get(id) ?? id}: ${agencies.join(', ')}`);

if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results.map(({ check, result }) => ({ id: check.id, title: check.title, ...result })), null, 1));
if (newOut) writeFileSync(newOut, freshLines.join('\n'));
if (args.includes('--count')) {
  console.log(total);
} else {
  const notRead = [...new Set(results.flatMap(r => r.result.notRead ?? []))];
  const out = [
    '# Data check report',
    // First, so the 64,000-character cut in the workflow never drops it.
    agencyMarker(agenciesNow),
    '',
    `${total} findings from ${CHECKS.length} checks, read from the live release. Updated on every data refresh (CIV-3786).`,
    '',
    '| Check | Found |', '| --- | --- |',
    ...results.map(({ check, result }) => `| ${check.title} | ${result.findings.length} |`),
    '',
    ...(freshLines.length ? ['### New since the last report', '', ...freshLines.map(l => `- ${markdownCell(l)}`), ''] : []),
    ...results.flatMap(({ check, result }) => checkSection(check, result)),
    ...(notRead.length ? ['### Agencies not read', '', notRead.join(', '), ''] : []),
  ];
  console.log(out.join('\n'));
}
