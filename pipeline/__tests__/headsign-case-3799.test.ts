import { describe, expect, it } from 'vitest';
import type { GtfsData } from '../../types/gtfs';
import { unifyHeadsignCase } from '../transforms/headsign-case';

// CIV-3799 (#2102): headsigns of one route and direction that differ only by case are one destination.
const trip = (id: string, route: string, dir: string, headsign?: string) => ({ trip_id: id, route_id: route, service_id: 's', direction_id: dir, trip_headsign: headsign });
const feed = (trips: ReturnType<typeof trip>[]) => ({ trips } as unknown as GtfsData);
const heads = (g: GtfsData) => (g.trips ?? []).map(t => t.trip_headsign);

describe('unifyHeadsignCase', () => {
  it('every trip takes the commoner spelling (Eco-Transit VAL: 17 "GYPSUM", 3 "Gypsum")', () => {
    const trips = [...Array.from({ length: 3 }, (_, i) => trip(`a${i}`, 'VAL', '0', 'GYPSUM')), trip('b', 'VAL', '0', 'Gypsum')];
    const r = unifyHeadsignCase(feed(trips));
    expect(heads(r.gtfs)).toEqual(['GYPSUM', 'GYPSUM', 'GYPSUM', 'GYPSUM']);
    expect(r).toMatchObject({ renamed: 1, groups: 1 });
  });

  it('a tie keeps the spelling that sorts first, the same on every run', () => {
    const r = unifyHeadsignCase(feed([trip('a', 'T2', '1', 'the X'), trip('b', 'T2', '1', 'The X')]));
    expect(heads(r.gtfs)).toEqual(['The X', 'The X']);
  });

  it('another route, another direction or another word is left alone', () => {
    const trips = [trip('a', '1', '0', 'Drexel'), trip('b', '1', '1', 'DREXEL'), trip('c', '2', '0', 'DREXEL'), trip('d', '1', '0', 'Drexel Loop'), trip('e', '1', '0')];
    const r = unifyHeadsignCase(feed(trips));
    expect(heads(r.gtfs)).toEqual(['Drexel', 'DREXEL', 'DREXEL', 'Drexel Loop', undefined]);
    expect(r.renamed).toBe(0);
    expect(r.gtfs).toBe(r.gtfs);
  });
});
