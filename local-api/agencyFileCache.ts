/**
 * CIV-4000: the one cache for an agency's published files that local-api reads (route names, stop names, schedule trips):
 * each agency's file is read once and kept for KEEP_MS; a failed read gives the empty value and is retried after
 * RETRY_MS, and the failure is logged. Each caller passes its own loader and empty value.
 */
const KEEP_MS = 6 * 60 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;

/** A per-agency cache over `load`; the returned function takes the slug and, for tests, the clock. */
export function agencyFileCache<T>(load: (slug: string) => Promise<T>, empty: () => T): (slug: string, now?: number) => Promise<T> {
  const cache = new Map<string, { at: number; ok: boolean; value: Promise<T> }>();
  return (slug, now = Date.now()) => {
    const hit = cache.get(slug);
    if (hit && now - hit.at < (hit.ok ? KEEP_MS : RETRY_MS)) return hit.value;
    // CIV-4013: a failed read is logged (the Worker's logs, the dev server's console), never dropped silently.
    const entry = { at: now, ok: true, value: load(slug).catch((e: unknown) => { entry.ok = false; console.error(`${slug}: published file read failed, retrying in ${RETRY_MS / 60_000} min: ${e instanceof Error ? e.message : String(e)}`); return empty(); }) };
    cache.set(slug, entry);
    return entry.value;
  };
}
