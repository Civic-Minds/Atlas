import { MODEL, PRICE_USD } from './config';
import type { AskStats } from './types';

const count = (n: number) => n.toLocaleString('en-US');
const total = (all: AskStats[], pick: (stats: AskStats) => number) => all.reduce((sum, stats) => sum + pick(stats), 0);
const inputTokens = (stats: AskStats) => stats.inputTokens + stats.cacheReadTokens + stats.cacheWriteTokens;

/** One agency's usage, for the workflow log. */
export function statsLine(slug: string, stats: AskStats): string {
  const cap = stats.cap === 'searches' ? 'search cap hit' : stats.cap ? `search cap not hit, ${stats.cap} cap hit` : 'search cap not hit';
  return `${slug}: stop reason ${stats.stopReason ?? 'none'}, ${stats.searchesUsed} of ${stats.searchesAllowed} searches used, ${cap}, `
    + `${stats.requests} ${stats.requests === 1 ? 'request' : 'requests'}, ${count(inputTokens(stats))} input and ${count(stats.outputTokens)} output tokens`;
}

/** Estimated list-price cost of the lookups, in US dollars. */
export function estimatedCostUsd(all: AskStats[]): number {
  return (total(all, s => s.inputTokens) * PRICE_USD.inputPerMTok
    + total(all, s => s.outputTokens) * PRICE_USD.outputPerMTok
    + total(all, s => s.cacheReadTokens) * PRICE_USD.cacheReadPerMTok
    + total(all, s => s.cacheWriteTokens) * PRICE_USD.cacheWritePerMTok) / 1_000_000
    + total(all, s => s.searchesUsed) * PRICE_USD.perSearch;
}

/** The run total and its estimated cost, for the workflow log. */
export function runTotalLines(all: AskStats[]): string[] {
  const capped = all.filter(stats => stats.cap !== null).length;
  return [
    `Run total: ${all.length} ${all.length === 1 ? 'agency' : 'agencies'}, ${total(all, s => s.requests)} requests, ${total(all, s => s.searchesUsed)} searches, `
      + `${count(total(all, inputTokens))} input and ${count(total(all, s => s.outputTokens))} output tokens, ${capped} stopped by a cap.`,
    `Estimated cost: $${estimatedCostUsd(all).toFixed(2)} (${MODEL} at $${PRICE_USD.inputPerMTok} per million input tokens and $${PRICE_USD.outputPerMTok} per million output tokens, `
      + `web search at $${PRICE_USD.perSearch * 1000} per 1,000 searches).`,
  ];
}
