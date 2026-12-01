import { mkdtempSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { flagsForZip, zipsIn } from '../feeds/trip-flags-local';

/** A small GTFS zip: route 5 with 8 daytime trips and, when `odd`, one more at 02:42 (Siskiyou-style, CIV-3279). */
async function feedZip(odd: boolean): Promise<Buffer> {
  const starts = ['10:55', '11:50', '12:45', '13:40', '14:35', '15:30', '16:25', '17:20', ...(odd ? ['02:42'] : [])];
  const zip = new JSZip();
  zip.file('routes.txt', 'route_id,route_type,route_short_name\n5,3,5\n');
  zip.file('stops.txt', 'stop_id,stop_name,stop_lat,stop_lon\nA,Yreka,41.73,-122.63\nB,Weed,41.42,-122.38\n');
  zip.file('trips.txt', 'route_id,service_id,trip_id\n' + starts.map((_, i) => `5,WK,t${i + 1}`).join('\n') + '\n');
  zip.file('stop_times.txt', 'trip_id,arrival_time,departure_time,stop_id,stop_sequence\n' + starts.map((s, i) => {
    const [h, m] = s.split(':').map(Number), end = h * 60 + m + 40;
    return `t${i + 1},${s}:00,${s}:00,A,1\nt${i + 1},${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}:00,,B,2`;
  }).join('\n') + '\n');
  return zip.generateAsync({ type: 'nodebuffer' });
}

describe('local trip-flag script (CIV-3305)', () => {
  it('finds every zip under a folder and flags only the Siskiyou-style feed, naming it by its folder', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'trip-flags-'));
    mkdirSync(join(dir, 'siskiyou')); mkdirSync(join(dir, 'normal'));
    writeFileSync(join(dir, 'siskiyou', 'feed.zip'), await feedZip(true));
    writeFileSync(join(dir, 'normal', 'feed.zip'), await feedZip(false));
    writeFileSync(join(dir, 'notes.txt'), 'not a feed');
    const zips = zipsIn(dir);
    expect(zips.map(z => z.slice(dir.length + 1))).toEqual(['normal/feed.zip', 'siskiyou/feed.zip']);
    const [normal, siskiyou] = await Promise.all(zips.map(flagsForZip));
    expect(normal).toMatchObject({ feed: 'normal/feed.zip', trips: 8, counts: {}, flags: [] });
    expect(siskiyou.counts).toEqual({ 'W090 time-of-day-isolated': 1 });
    expect(siskiyou.flags[0].evidence).toContain('trip t9 on route 5');
    // Read-only: nothing new appears in the folder.
    expect(readdirSync(dir).sort()).toEqual(['normal', 'notes.txt', 'siskiyou']);
  });

  it('reports a zip it cannot read instead of stopping', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'trip-flags-'));
    writeFileSync(join(dir, 'broken.zip'), 'not a zip');
    const r = await flagsForZip(join(dir, 'broken.zip'));
    expect(r.flags).toEqual([]);
    expect(r.error).toBeTruthy();
  });
});
