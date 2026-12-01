import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { liveContextFilter } from '../useLiveVehiclesLayer';

// #2060 (CIV-3663): Live's context lines pick each agency's own day, not the viewer's.
describe('liveContextFilter', () => {
  it('reads the agency\'s day: Saturday 11:30 PM in Toronto stays Saturday for a viewer already on Sunday', () => {
    // 04:30 UTC Sunday 6 December 2026: Saturday 11:30 PM in Toronto, Sunday afternoon in Tokyo or Europe's morning.
    const f = JSON.stringify(liveContextFilter(['ttc::501'], new Date('2026-12-06T04:30:00Z')));
    expect(f).toContain('"Saturday"');
    expect(f).not.toContain('"Sunday"');
  });

  it('gives each agency its own day', () => {
    // 16:00 UTC Saturday: Saturday everywhere in North America.
    const f = liveContextFilter(['ttc::501', 'sfmta::N'], new Date('2026-12-05T16:00:00Z')) as unknown[];
    expect(f[0]).toBe('any');
    expect(f.slice(1).map(x => JSON.stringify(x))).toEqual([
      JSON.stringify(['all', ['==', ['get', 'agencySlug'], 'ttc'], ['==', ['get', 'routeShortName'], '501'], ['==', ['coalesce', ['get', 'day'], 'Saturday'], 'Saturday']]),
      JSON.stringify(['all', ['==', ['get', 'agencySlug'], 'sfmta'], ['==', ['get', 'routeShortName'], 'N'], ['==', ['coalesce', ['get', 'day'], 'Saturday'], 'Saturday']]),
    ]);
  });

  it('matches nothing with no routes', () => {
    expect(liveContextFilter([])).toEqual(['==', ['get', 'agencySlug'], '']);
  });

  it('never reads the viewer\'s day', () => {
    const src = readFileSync(new URL('../useLiveVehiclesLayer.ts', import.meta.url), 'utf8');
    expect(src).not.toMatch(/getNowDay\(|getDay\(/);
  });
});
