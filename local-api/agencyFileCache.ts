/**
 * CIV-4000: the one cache for an agency's published files that local-api reads (route names, stop names, schedule trips):
 * each agency's file is read once and kept for KEEP_MS; a failed read gives the empty value and is retried after
 * RETRY_MS. Each caller passes its own loader and empty value.
 */
const KEEP_MS = 6 * 60 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;

/** A per-agency cache over `load`; the returned function takes the slug and, for tests, the clock. */
export function agencyFileCache<T>(load: (slug: string) => Promise<T>, empty: () => T): (slug: string, now?: number) => Promise<T> {
  const cache = new Map<string, { at: number; ok: boolean; value: Promise<T> }>();
  return (slug, now = Date.now()) => {
    const hit = cache.get(slug);
    if (hit && now - hit.at < (hit.ok ? KEEP_MS : RETRY_MS)) return hit.value;
    const entry = { at: now, ok: true, value: load(slug).catch(() => { entry.ok = false; return empty(); }) };
    cache.set(slug, entry);
    return entry.value;
  };
}
