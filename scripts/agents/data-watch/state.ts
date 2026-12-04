/**
 * CIV-4028: what the data watch saw last week, kept between runs as a GitHub Actions artifact
 * (the workflow downloads the last successful run's copy and uploads the new one). Only public pages'
 * text and Linear IDs are in it. No state means a first run: it records every page and files nothing.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

export const STATE_VERSION = 1;

export interface PageState {
  hash: string;
  /** Last text read; null for a binary page (only its hash is kept). */
  text: string | null;
  firstSeenAt: string;
  lastChangedAt: string;
  lastCheckedAt: string;
  /** Reads in a row that failed; reset on a good read. */
  failures: number;
}

export interface WatchState {
  version: number;
  pages: Record<string, PageState>;
  /** Linear issues already filed, by hit key (kind, URL and the new page's hash), so one change files once. */
  filed: Record<string, { issue: string; at: string }>;
}

export const emptyState = (): WatchState => ({ version: STATE_VERSION, pages: {}, filed: {} });

/** Reads a gzipped state file; a missing or unreadable one is a first run (null). */
export function loadState(path: string): WatchState | null {
  if (!existsSync(path)) return null;
  try {
    const s = JSON.parse(gunzipSync(readFileSync(path)).toString('utf8')) as WatchState;
    return s && s.version === STATE_VERSION && s.pages ? { ...s, filed: s.filed ?? {} } : null;
  } catch {
    return null;
  }
}

export function saveState(path: string, state: WatchState): void {
  writeFileSync(path, gzipSync(JSON.stringify(state)));
}

/** The page key: kind and URL, since one URL could in principle be watched for both. */
export const pageKey = (kind: string, url: string) => `${kind} ${url}`;
