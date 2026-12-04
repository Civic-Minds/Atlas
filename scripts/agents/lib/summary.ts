/**
 * Job summary for Atlas background agents. Atlas is a public repo: Actions logs and
 * summaries are public, so this prints only counts, IDs, stop reason and cost, never
 * issue text or Ryan's words.
 */
import { appendFileSync } from 'node:fs';
import type { RunAgentResult } from './claude';

export function runSummaryLines(agent: string, ref: string, r: RunAgentResult): string[] {
  const u = r.usage;
  return [
    `### ${agent}: ${ref}`,
    '',
    '| Turns | Stop | Model | Input | Output | Cache read | Cache write | Cost |',
    '|---|---|---|---|---|---|---|---|',
    `| ${r.turns}${r.hitTurnCap ? ' (cap)' : ''} | ${r.stopReason} | ${r.servedBy} | ${u.inputTokens} | ${u.outputTokens} | ${u.cacheReadTokens} | ${u.cacheWriteTokens} | $${r.costUsd.toFixed(4)} |`,
  ];
}

/** Appends lines to $GITHUB_STEP_SUMMARY when set, and always prints them. */
export function writeSummary(lines: string[]): void {
  const text = lines.join('\n') + '\n';
  process.stdout.write(text);
  const file = process.env.GITHUB_STEP_SUMMARY;
  if (file) appendFileSync(file, text);
}
