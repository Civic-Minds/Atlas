import { getAgencyDataUrl } from '../shared/config.js';

/**
 * CIV-4013: where local-api reads an agency's published files (route file, stops file, trips file). On the Mac it fetches
 * the public URL; the atlas-live-read Worker reads them through its read-only R2 binding to the public data bucket
 * (ATLAS_DATA), as the hosted MCP does (CIV-3165), because the site's bot protection challenges a Worker fetching the
 * public URL from a Cloudflare address with no user-agent, and the reads then failed. The key is the URL's path,
 * "atlas/ttc-trips.json".
 */
export type PublishedVariant = '' | '-stops' | '-trips';
type BucketRead = (key: string) => Promise<string | null>;

let bucketRead: BucketRead | null = null;

/** The Worker sets its binding's reader; null goes back to the public URL. */
export function setPublishedFileSource(read: BucketRead | null): void {
  bucketRead = read;
}

/** One agency's published file as JSON. A missing or unreadable file throws, naming the file and why. */
export async function publishedJson<T>(slug: string, variant: PublishedVariant): Promise<T> {
  const url = getAgencyDataUrl(slug, variant);
  const key = new URL(url).pathname.replace(/^\/+/, '');
  if (bucketRead) {
    const text = await bucketRead(key);
    if (text == null) throw new Error(`${key}: not in the data bucket`);
    return JSON.parse(text) as T;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status}`);
  return await res.json() as T;
}
