import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { processGtfsBuffer } from '../process-core';

async function fixtureZip(name: string): Promise<Buffer> {
  const dir = resolve(__dirname, 'fixtures', name);
  const zip = new JSZip();
  for (const file of readdirSync(dir)) zip.file(file, readFileSync(resolve(dir, file)));
  return zip.generateAsync({ type: 'nodebuffer' });
}

describe('stops of patterns a row absorbs (CIV-3943)', () => {
  // Real TTC feed (2026-11-01 to 12-21), route 305 Eglinton East night bus. The weekday row to
  // Broadview is drawn on one pattern; another pattern it absorbs serves stop 1759, which the
  // drawn line never reaches. That stop had no weekday value, so its card showed nothing for 305.
  it('gives the absorbed stop a value on the row, without adding it to the drawn line', async () => {
    const result = await processGtfsBuffer(await fixtureZip('ttc-305-absorbed-stops'), undefined, { slug: 'ttc' });
    const rows = JSON.parse(result.geojson).features
      .map((feature: any) => feature.properties)
      .filter((p: any) => p.stopId == null && p.routeShortName === '305' && p.day === 'Weekday'
        && p.directionId === 0 && p.headsign === 'Broadview');
    expect(rows).toHaveLength(1);
    const row = rows[0];
    expect(row.stopPeriodHeadways['1759']).toEqual({ overnight: 20 });
    expect(row.stopOrder ?? []).not.toContain('1759');
  });

  // Real CapMetro feed, route 392 Kramer Station WB, weekday. The row is drawn on shape 3850 (5 trips at stop 5335, which sits
  // off the drawn line) and absorbs shapes 3849, 3851, 3853, 3854 and 3855 (20 more trips there). The stop's value read only the
  // absorbed 20 trips (midday 51 min); the row's 25 trips there give 35.
  it('counts the drawn pattern\'s own trips at an absorbed stop it also serves', async () => {
    const result = await processGtfsBuffer(await fixtureZip('capmetro-335-392-243'), undefined, { slug: 'capmetro' });
    const rows = JSON.parse(result.geojson).features
      .map((feature: any) => feature.properties)
      .filter((p: any) => p.stopId == null && p.routeShortName === '392' && p.day === 'Weekday' && p.directionId === 1);
    expect(rows).toHaveLength(1);
    const row = rows[0];
    expect(row.stopOrder ?? []).not.toContain('5335');
    expect(row.stopPeriodHeadways['5335']).toEqual({ amPeak: 35, midday: 35, pmPeak: 35, evening: 35 });
  });
});
