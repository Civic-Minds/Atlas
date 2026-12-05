import { staleFeedRows, type StaleFeedRow } from '../report-stale-feeds';
import { MAX_CHECKED_URLS, MAX_URL_LENGTH } from './config';
import type { FinderAgency, FinderAnswer, IndexAgency } from './types';

/** An http(s) link to a public host name, normalised, or null. */
export function publicHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    // The script fetches these links, so only real public host names: no IP addresses, no localhost.
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]+$/i.test(url.hostname)) return null;
    url.username = '';
    url.password = '';
    return url.href;
  } catch {
    return null;
  }
}

/** The currently expired public agencies, from the same function the weekly issue uses. */
export function expiredAgencies(agencies: IndexAgency[], today?: string): FinderAgency[] {
  const bySlug = new Map(agencies.map(a => [a.slug, a]));
  return staleFeedRows(agencies, today).map((row: StaleFeedRow) => {
    const agency = bySlug.get(row.slug);
    const known = [row.feedUrl, agency?.mdbFeedUrl, agency?.lastFeedSourceUrl, ...(agency?.feedFallbackUrls ?? [])];
    return {
      slug: row.slug,
      name: row.name,
      region: row.region,
      expiredOn: row.expiredOn,
      websiteUrl: agency?.websiteUrl ?? null,
      knownFeedUrls: [...new Set(known.filter((u): u is string => typeof u === 'string' && u.length > 0))],
    };
  });
}

/** Validates the model's structured answer. Anything that does not fit returns null. */
export function parseFinderAnswer(raw: unknown): FinderAnswer | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const { outcome, link_url, source_page_url, checked_urls } = raw as Record<string, unknown>;
  // Over-long links are refused: all of them are printed in the comment, which has a size limit.
  const modelUrl = (value: unknown) => {
    const url = publicHttpUrl(value);
    return url && url.length <= MAX_URL_LENGTH ? url : null;
  };
  if (outcome === 'nothing_found') {
    // The "looked at" pages are links and nothing else: an entry that is not a public link is
    // dropped, and only the first few are kept.
    const checked = (Array.isArray(checked_urls) ? checked_urls : []).map(modelUrl).filter((url): url is string => url !== null);
    return { outcome, checkedUrls: [...new Set(checked)].slice(0, MAX_CHECKED_URLS) };
  }
  const sourcePageUrl = modelUrl(source_page_url);
  if (!sourcePageUrl) return null;
  if (outcome === 'service_ended') return { outcome, sourcePageUrl };
  if (outcome !== 'link_found') return null;
  const linkUrl = modelUrl(link_url);
  return linkUrl ? { outcome, linkUrl, sourcePageUrl } : null;
}

/**
 * The full link in one spelling: lower-case scheme and host, no default port, no trailing slash,
 * no "#..." part. Everything else (host, every path segment, file name, query) is kept as it is.
 */
export function normalizedUrl(value: string): string {
  try {
    const url = new URL(value.trim());
    url.hash = '';
    url.username = '';
    url.password = '';
    url.pathname = url.pathname.replace(/\/+$/, '') || '/';
    return url.href;
  } catch {
    return value.trim();
  }
}

/**
 * True only when a suggested link is exactly one Atlas already uses, compared as whole normalised
 * links. A link that differs anywhere is new: Fresno moved its feed from /downloads/fax_gtfs.zip
 * to /downloads/zip/fax_gtfs.zip and kept serving the old file at the old address (CIV-1362).
 */
export function isKnownFeedUrl(candidate: string, known: string[]): boolean {
  const target = normalizedUrl(candidate);
  return known.some(url => normalizedUrl(url) === target);
}
