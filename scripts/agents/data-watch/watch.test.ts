import { describe, expect, it, vi } from 'vitest';
import { htmlToText, lineChanges } from './pageText';
import { emptyState, pageKey } from './state';
import { MAX_FILED_PER_RUN, parseVerdict, runWatch, type WatchDeps } from './watch';
import type { WatchTarget } from './targets';

const target = (url: string, kind: WatchTarget['kind'] = 'terms', slugs = ['abc']): WatchTarget => ({ url, kind, slugs });
const page = (text: string) => ({ ok: true as const, hash: `h:${text}`, text, contentType: 'text/html' });

function deps(pages: Record<string, string>, verdict: string | null = '{"kind":"none","summary":"x"}'): WatchDeps & { filed: unknown[]; classifyCalls: number } {
  const d = {
    filed: [] as unknown[],
    classifyCalls: 0,
    readPage: async (url: string) => (url in pages ? page(pages[url]) : { ok: false as const, reason: 'http 404' }),
    classify: async () => { d.classifyCalls++; return { verdict: verdict === null ? null : parseVerdict(verdict), costUsd: 0.001, stopReason: 'end_turn' }; },
    fileTask: async (t: unknown) => { d.filed.push(t); return `CIV-${9000 + d.filed.length}`; },
    now: () => '2026-12-07T16:00:00Z',
  };
  return d;
}

describe('data watch (CIV-4028)', () => {
  it('a first run records every page and files nothing', async () => {
    const d = deps({ 'https://a.test/terms': 'Terms v1' });
    const { state, summary } = await runWatch([target('https://a.test/terms')], null, d);
    expect(summary.firstRun).toBe(true);
    expect(d.classifyCalls).toBe(0);
    expect(d.filed).toEqual([]);
    expect(state.pages[pageKey('terms', 'https://a.test/terms')].text).toBe('Terms v1');
  });

  it('a week with no change calls Claude for nothing and files nothing', async () => {
    const d = deps({ 'https://a.test/terms': 'Terms v1' });
    const first = await runWatch([target('https://a.test/terms')], null, d);
    const { summary } = await runWatch([target('https://a.test/terms')], first.state, d);
    expect(summary.changed).toBe(0);
    expect(d.classifyCalls).toBe(0);
    expect(summary.costUsd).toBe(0);
  });

  it('a changed page judged a hit files one task, once', async () => {
    const t = target('https://a.test/gtfs', 'terms', ['abc', 'def']);
    const first = await runWatch([t], null, deps({ [t.url]: 'Feed: gtfs-2026.zip' }));
    const d = deps({ [t.url]: 'Feed: gtfs-2027.zip' }, '{"kind":"new_feed","summary":"A 2027 feed was posted."}');
    const second = await runWatch([t], first.state, d);
    expect(second.summary.filed).toEqual(['CIV-9001']);
    expect(d.filed[0]).toMatchObject({ kind: 'new_feed', underDataRequests: true, title: 'Data watch: new GTFS feed (abc, def)' });
    // Same page next week: no new change, nothing filed again.
    const third = await runWatch([t], second.state, d);
    expect(third.summary.filed).toEqual([]);
  });

  it('a change Claude could not judge is kept for next week', async () => {
    const t = target('https://a.test/terms');
    const first = await runWatch([t], null, deps({ [t.url]: 'v1' }));
    const second = await runWatch([t], first.state, deps({ [t.url]: 'v2' }, null));
    expect(second.summary.deferred).toBe(1);
    expect(second.state.pages[pageKey('terms', t.url)].text).toBe('v1');
  });

  it('a failed read keeps last week\'s copy and counts the failure', async () => {
    const t = target('https://a.test/terms');
    const first = await runWatch([t], null, deps({ [t.url]: 'v1' }));
    const second = await runWatch([t], first.state, deps({}));
    expect(second.summary.readFailures).toBe(1);
    expect(second.state.pages[pageKey('terms', t.url)]).toMatchObject({ text: 'v1', failures: 1 });
  });

  it('caps the tasks filed in one run and retries the rest next week', async () => {
    const ts = Array.from({ length: MAX_FILED_PER_RUN + 2 }, (_, i) => target(`https://a.test/${i}`));
    const before = Object.fromEntries(ts.map((t) => [t.url, 'old']));
    const after = Object.fromEntries(ts.map((t) => [t.url, 'new terms']));
    const first = await runWatch(ts, null, deps(before));
    const d = deps(after, '{"kind":"terms_change","summary":"Credit wording changed."}');
    const second = await runWatch(ts, first.state, d);
    expect(second.summary.filed).toHaveLength(MAX_FILED_PER_RUN);
    expect(second.summary.fileSkipped).toBe(2);
    const third = await runWatch(ts, second.state, d);
    expect(third.summary.filed).toHaveLength(2);
  });

  it('only reorders: no Claude call', async () => {
    const t = target('https://a.test/terms');
    const first = await runWatch([t], null, deps({ [t.url]: 'a\nb' }));
    const d = deps({ [t.url]: 'b\na' });
    await runWatch([t], first.state, d);
    expect(d.classifyCalls).toBe(0);
  });

  it('parseVerdict rejects anything but the four kinds', () => {
    expect(parseVerdict('{"kind":"delete_everything"}')).toBeNull();
    expect(parseVerdict('nope')).toBeNull();
    expect(parseVerdict('Sure: {"kind":"zone_map","summary":"New zone east of the river."}')).toEqual({ kind: 'zone_map', summary: 'New zone east of the river.' });
  });

  it('parseVerdict refuses a summary with leaked markup (CIV-4062)', () => {
    expect(parseVerdict(JSON.stringify({ kind: 'new_feed', summary: 'New feed link.</parameter>Wait, correcting below.' }))).toBeNull();
    expect(parseVerdict(JSON.stringify({ kind: 'new_feed', summary: 'New feed {"kind":"none"}' }))).toBeNull();
    expect(parseVerdict(JSON.stringify({ kind: 'terms_change', summary: 'Credit now needs < 10 words.' }))?.kind).toBe('terms_change');
  });

  it('htmlToText keeps visible text and feed links, drops scripts and page furniture', () => {
    const html = '<html><body><nav>Menu</nav><script>evil()</script><h1>Developers</h1><p>Download the  feed</p><a href="/gtfs/google_transit.zip">GTFS</a><footer>© 2026</footer></body></html>';
    expect(htmlToText(html, 'https://a.test/dev')).toBe('Developers\nDownload the feed\nGTFS\n[link: GTFS -> https://a.test/gtfs/google_transit.zip]');
  });

  it('lineChanges lists added and removed lines', () => {
    expect(lineChanges('a\nb', 'b\nc')).toEqual({ added: ['c'], removed: ['a'] });
  });

  it('emptyState is a version-1 state', () => {
    expect(emptyState()).toEqual({ version: 1, pages: {}, filed: {} });
  });

  it('a classify error counts as not judged', async () => {
    const t = target('https://a.test/terms');
    const first = await runWatch([t], null, deps({ [t.url]: 'v1' }));
    const d = deps({ [t.url]: 'v2' });
    d.classify = vi.fn(async () => { throw new Error('boom'); });
    const second = await runWatch([t], first.state, d);
    expect(second.summary.stopReasons).toEqual({ error: 1 });
    expect(second.summary.deferred).toBe(1);
  });
});
