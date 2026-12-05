import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import JSZip from 'jszip';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { processGtfsBuffer } from '../process-core';
import { runsNightOnly } from '../terminalReadings';

// YRT Viva Blue (real feed 2026.09.06, route 601, weekday service 155.0.1 only, shapes
// thinned to every 25th point). Northbound "Newmarket Terminal - NB" runs on two shapes:
// 83258, 85 trips from Finch GO all day, and 83259, 11 trips from Richmond Hill Centre
// between 03:00 and 06:00. Both clean to the same headsign, so they share a dedupe slot, and
// the pre-dawn shape (no midday service, median 11) won it on headway: the Newmarket feature
// had headwayByPeriod null in every daytime period and read "limited" midday (#746).
// Hand count, Wed Oct 14 2026: Finch GO departures for Newmarket every 16 from 10:00 to 15:00.
async function fixtureZip(name = 'yrt-viva-blue-night-shape'): Promise<Buffer> {
  const dir = resolve(__dirname, 'fixtures', name);
  const zip = new JSZip();
  for (const file of readdirSync(dir)) zip.file(file, readFileSync(resolve(dir, file)));
  return zip.generateAsync({ type: 'nodebuffer' });
}

describe('feature dedupe between a daytime and a night-only pattern', () => {
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-10-13T12:00:00') });
  });
  afterAll(() => {
    vi.useRealTimers();
  });

  it('keeps the all-day Newmarket pattern over the pre-dawn short trips (YRT Viva Blue)', async () => {
    const result = await processGtfsBuffer(await fixtureZip(), undefined, { slug: 'yrt' });
    const weekday = JSON.parse(result.geojson).features
      .map((feature: any) => feature.properties)
      .filter((p: any) => p.routeId === '601' && p.day === 'Weekday' && p.stopId == null);
    const newmarket = weekday.find((p: any) => p.directionId === 0);
    expect(newmarket.headsign).toBe('Newmarket Terminal');
    expect(newmarket.headwayByPeriod.midday).toBe(16);
    expect(newmarket.headway).toBe(16);
    // The southbound direction has one pattern and is unchanged.
    const finch = weekday.find((p: any) => p.directionId === 1);
    expect(finch.headwayByPeriod.midday).not.toBeNull();
  });

  it("keeps a night route's own slot over its first Sunday-morning trips (TTC 320 Yonge)", async () => {
    // Real TTC fresh feed (20261031), route 320, Sunday service 3 only, shapes thinned. Southbound
    // to Queens Quay runs every 5 overnight (shapes 1122411/1122412, 25:12-27:27) and shape
    // 1122410 adds 31 trips 03:47-07:52 that reach the AM peak but never the midday. The night
    // route keeps its overnight pattern (5, tier 5 inside, read as 10 since CIV-1813's one scale); before the rule was limited to patterns
    // with midday service, the morning trips took the slot (6, infrequent).
    const result = await processGtfsBuffer(await fixtureZip('ttc-320-sunday-night'), undefined, { slug: 'ttc' });
    const queensQuay = JSON.parse(result.geojson).features
      .map((feature: any) => feature.properties)
      .find((p: any) => p.routeId === '320' && p.day === 'Sunday' && p.directionId === 0 && p.stopId == null);
    expect([queensQuay.headway, queensQuay.tier]).toEqual([5, '5']);
  });

  it("publishes a night-only route's stop list and overnight stop values (TTC 320 night trips, CIV-3920)", async () => {
    // A night-only line has no all-day stop value, so it published no stop list and no stop period values, and stop cards
    // left it out (TTC 305 at Broadview Ave at Langley Ave, #2138). Its stops are the ones with a period value. Fixture: the
    // 320 Sunday fixture above with only its trips that run between midnight and 6 AM (75 of 172).
    const result = await processGtfsBuffer(await fixtureZip('ttc-320-night-only'), undefined, { slug: 'ttc' });
    const queensQuay = JSON.parse(result.geojson).features
      .map((feature: any) => feature.properties)
      .find((p: any) => p.routeId === '320' && p.day === 'Sunday' && p.directionId === 0 && p.stopId == null);
    expect(queensQuay.stopOrder?.length).toBeGreaterThan(1);
    const overnight = queensQuay.stopOrder.filter((id: string) => queensQuay.stopPeriodHeadways?.[id]?.overnight != null);
    expect(overnight.length).toBeGreaterThan(1);
    expect(queensQuay.stopHeadways).toBeUndefined();
  });

  it('a daytime line keeps its all-day stop values (YRT Viva Blue)', async () => {
    const result = await processGtfsBuffer(await fixtureZip(), undefined, { slug: 'yrt' });
    const finch = JSON.parse(result.geojson).features
      .map((feature: any) => feature.properties)
      .find((p: any) => p.routeId === '601' && p.day === 'Weekday' && p.directionId === 1 && p.stopId == null);
    expect(Object.keys(finch.stopHeadways ?? {}).length).toBeGreaterThan(1);
  });
});

describe('runsNightOnly (CIV-3920)', () => {
  it('is a night line only with night departures and none from 9 AM to 11 PM', () => {
    // TTC 305-style night trips (1:30 AM to 5:30 AM, written as 25:30 to 29:30), and a 6:18 AM last trip (TTC 320).
    expect(runsNightOnly([[1530, 1620, 1770], [378]])).toBe(true);
    expect(runsNightOnly([[90, 200, 330]])).toBe(true);
    // A peak-only express (AC Transit NX3): 6 to 8:30 AM only, no night departure.
    expect(runsNightOnly([[370, 420, 500]])).toBe(false);
    // A daytime line.
    expect(runsNightOnly([[600, 1380]])).toBe(false);
    expect(runsNightOnly([])).toBe(false);
  });
});
