import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import JSZip from 'jszip';
import { commentBody, earlyTrips, lastPosted, notices, type Problem, type Result } from '../feed-problem-watch';

// CIV-3267: post the first week a reported problem reads fixed, and once if it breaks again; never repeat.
const problems: Problem[] = [
  { id: 'a-expired', title: 'A feed expired', linear: ['CIV-1'], check: { type: 'feed-end-date', slug: 'a' } },
  { id: 'b-blocked', title: 'B blocks downloads', linear: ['CIV-2'], check: { type: 'url-zip', url: 'https://example.org/b.zip' } },
];

describe('feed problem watch (CIV-3267)', () => {
  it('posts a newly fixed problem once, with its marker', () => {
    const results: Result[] = [{ id: 'a-expired', status: 'fixed', detail: 'the feed now runs to 20270601' }, { id: 'b-blocked', status: 'broken', detail: 'HTTP 403' }];
    const first = notices(results, lastPosted([]));
    expect(first.map(n => [n.id, n.change])).toEqual([['a-expired', 'fixed']]);
    const body = commentBody(first, problems, '2026-11-30');
    expect(body).toContain('<!-- feed-watch:a-expired:fixed -->');
    expect(body).toContain('CIV-1');
    expect(notices(results, lastPosted([body]))).toEqual([]);
  });
  it('posts once when a fixed problem breaks again, and stays quiet on errors', () => {
    const posted = lastPosted(['<!-- feed-watch:a-expired:fixed -->']);
    expect(notices([{ id: 'a-expired', status: 'broken', detail: 'the feed still ends 20261114' }], posted).map(n => n.change)).toEqual(['broke again']);
    expect(notices([{ id: 'a-expired', status: 'error', detail: 'timeout' }], posted)).toEqual([]);
    expect(notices([{ id: 'b-blocked', status: 'broken', detail: 'HTTP 403' }], posted)).toEqual([]);
  });
  it('every listed problem has a known check, an agency that exists, and its Linear item', () => {
    const list = JSON.parse(readFileSync(resolve(__dirname, '../../shared/data/reported-problems.json'), 'utf8')) as { problems: Problem[] };
    const ids = new Set<string>();
    for (const p of list.problems) {
      expect(ids.has(p.id)).toBe(false); ids.add(p.id);
      expect(p.linear.length).toBeGreaterThan(0);
      expect(['feed-end-date', 'url-zip', 'rt-direction', 'early-trips']).toContain(p.check.type);
      const slug = (p.check as { slug?: string }).slug;
      if (slug) expect(() => readFileSync(resolve(__dirname, `../../config/agencies/${slug}.json`))).not.toThrow();
    }
  });
  it("finds a route's trips that start before a time (CIV-3279: Siskiyou's 2:42 AM trip)", async () => {
    const zip = new JSZip();
    zip.file('routes.txt', 'route_id,route_short_name\n10986,5\n10985,1\n');
    zip.file('trips.txt', 'route_id,service_id,trip_id\n10986,wk,early\n10986,wk,day\n10985,wk,other\n');
    zip.file('stop_times.txt', 'trip_id,arrival_time,departure_time,stop_id,stop_sequence\nearly,02:42:00,02:42:00,a,1\nearly,03:19:00,03:19:00,b,2\nday,10:55:00,10:55:00,a,1\nother,4:30:00,4:30:00,a,1\n');
    const buf = await zip.generateAsync({ type: 'nodebuffer' });
    expect(await earlyTrips(buf, '5', '05:00:00')).toEqual(['early 02:42:00']);
    expect(await earlyTrips(buf, '1', '05:00:00')).toEqual(['other 4:30:00']);
    expect(await earlyTrips(buf, '5', '02:00:00')).toEqual([]);
  });
});
