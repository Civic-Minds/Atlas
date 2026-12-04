/**
 * CIV-4028: a watched page as plain text, so a week-on-week change can be diffed line by line.
 *
 * HTML is parsed with jsdom (scripts never run) and reduced to its visible text, one block per line.
 * Links that look like feeds or documents are kept as "[link: text -> href]" lines, so a new GTFS zip
 * or a new terms PDF shows up even when the page's words don't change. A PDF or other binary page is
 * kept as a hash only: it can be seen to change, but not read.
 */
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { SITE_URL } from '../../../shared/rules/paths';

/** Longest text kept per page; the rest is cut (terms pages run long, but rarely past this). */
export const MAX_PAGE_CHARS = 60_000;
export const FETCH_TIMEOUT_MS = 25_000;
export const USER_AGENT = `AtlasDataWatch/1.0 (+${SITE_URL})`;

export interface PageRead {
  ok: true;
  /** sha256 of `text` (or of the raw bytes for a binary page). */
  hash: string;
  /** Normalised text, or null for a binary page. */
  text: string | null;
  contentType: string;
}
export interface PageFail { ok: false; reason: string }

const DROP = 'script,style,noscript,template,svg,iframe,nav,header,footer,form,[aria-hidden="true"],[role="navigation"],[role="banner"],[role="contentinfo"]';
const BLOCK = new Set(['P', 'DIV', 'LI', 'TR', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'ARTICLE', 'BR', 'TD', 'TH', 'DT', 'DD', 'BLOCKQUOTE', 'PRE', 'MAIN', 'TABLE', 'UL', 'OL']);
const LINK_OF_INTEREST = /gtfs|\.zip(\?|$)|\.pdf(\?|$)|licen[cs]e|terms|conditions|developer|open[- ]?data|zone|on[- ]?demand|microtransit/i;

const sha256 = (s: string | Buffer) => createHash('sha256').update(s).digest('hex');

/** Visible text of an HTML document, one line per block, with feed and document links listed after. */
export function htmlToText(html: string, baseUrl: string): string {
  const { document } = new JSDOM(html, { url: baseUrl }).window;
  document.querySelectorAll(DROP).forEach((el) => el.remove());
  const body = document.body ?? document.documentElement;
  const parts: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === 3) { parts.push(node.textContent ?? ''); return; }
    if (node.nodeType !== 1) return;
    const block = BLOCK.has((node as Element).tagName);
    if (block) parts.push('\n');
    node.childNodes.forEach(walk);
    if (block) parts.push('\n');
  };
  walk(body);
  const lines = parts.join('').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const links = new Set<string>();
  for (const a of document.querySelectorAll('a[href]')) {
    const href = (a as HTMLAnchorElement).href;
    const text = (a.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!/^https?:/i.test(href)) continue;
    if (LINK_OF_INTEREST.test(href) || LINK_OF_INTEREST.test(text)) links.add(`[link: ${text.slice(0, 120)} -> ${href}]`);
  }
  return [...lines, ...[...links].sort()].join('\n').slice(0, MAX_PAGE_CHARS);
}

export async function readPage(url: string, fetchImpl: typeof fetch = fetch): Promise<PageRead | PageFail> {
  try {
    const res = await fetchImpl(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.5' },
    });
    if (!res.ok) return { ok: false, reason: `http ${res.status}` };
    const contentType = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
    if (contentType.includes('html') || contentType.startsWith('text/')) {
      const raw = await res.text();
      const text = contentType.includes('html') ? htmlToText(raw, res.url || url) : raw.replace(/[ \t]+/g, ' ').slice(0, MAX_PAGE_CHARS);
      return { ok: true, hash: sha256(text), text, contentType };
    }
    const buf = Buffer.from(await res.arrayBuffer());
    return { ok: true, hash: sha256(buf), text: null, contentType: contentType || 'application/octet-stream' };
  } catch (err) {
    const name = (err as Error)?.name ?? 'Error';
    return { ok: false, reason: name === 'TimeoutError' ? 'timeout' : name };
  }
}

/** The lines added and removed between two texts (set difference; order is not a change). */
export function lineChanges(before: string, after: string): { added: string[]; removed: string[] } {
  const a = new Set(before.split('\n'));
  const b = new Set(after.split('\n'));
  return { added: [...b].filter((l) => !a.has(l)), removed: [...a].filter((l) => !b.has(l)) };
}
