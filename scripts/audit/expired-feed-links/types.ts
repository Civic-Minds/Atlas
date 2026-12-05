import type { StaleFeedAgency } from '../report-stale-feeds';

export interface FinderAgency {
  slug: string;
  name: string;
  region: string;
  expiredOn: string;
  websiteUrl: string | null;
  /** Every feed link Atlas already knows for this agency. */
  knownFeedUrls: string[];
}

export type FinderAnswer =
  | { outcome: 'link_found'; linkUrl: string; sourcePageUrl: string }
  | { outcome: 'service_ended'; sourcePageUrl: string }
  | { outcome: 'nothing_found'; checkedUrls: string[] };

/** Which spending cap stopped a lookup before the model was done. */
export type CapHit = 'searches' | 'output' | 'requests';

/** What one agency's lookup used. Only ever written to the workflow log. */
export interface AskStats {
  /** Stop reason of the last response, or null when no response arrived. */
  stopReason: string | null;
  requests: number;
  searchesUsed: number;
  searchesAllowed: number;
  /** The cap that was reached, or null. "searches" also covers a search the API refused. */
  cap: CapHit | null;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
}

export interface LinkCheck {
  verified: boolean;
  /** Plain-language result, shown in the comment. */
  detail: string;
}

export type AgencyResult =
  | { kind: 'link'; linkUrl: string; sourcePageUrl: string; check: LinkCheck }
  | { kind: 'ended'; sourcePageUrl: string }
  | { kind: 'nothing'; reason?: string; checkedUrls?: string[] }
  /** A spending cap cut the lookup short, so "nothing found" would claim too much. */
  | { kind: 'capped'; cap: CapHit; checkedUrls?: string[] }
  | { kind: 'error' };

/**
 * Asks the model about one agency and returns its raw structured answer. The signal fires at the
 * run's time cap and must stop the request. onStats is called once, when the lookup ends (also
 * when it fails), with what it used. Tests pass a fake.
 */
export type AskModel = (agency: FinderAgency, signal?: AbortSignal, onStats?: (stats: AskStats) => void) => Promise<unknown>;
export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;
/** Runs the GitHub CLI and returns its output. Tests pass a fake. */
export type GhRunner = (args: string[], input?: string) => string;

export type IndexAgency = StaleFeedAgency & {
  websiteUrl?: string | null;
  mdbFeedUrl?: string | null;
  feedFallbackUrls?: string[];
  lastFeedSourceUrl?: string | null;
};
